<?php

namespace Tests\Feature;

use App\Domain\Curriculum\ContentRegistryImporter;
use App\Domain\Curriculum\CurriculumImporter;
use App\Models\AssessmentItem;
use App\Models\Chapter;
use App\Models\Grade;
use App\Models\LearningPoint;
use App\Models\Lesson;
use App\Models\StudentLessonProgress;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * A LEGACY lesson — an old chapter of the old site, playable until v2 lessons replace it
 * (docs/architecture/LEGACY_LESSONS.md, owner 2026-11-30). The curriculum export carries it with `kind: 'legacy'`,
 * in the unit it sits in, `available`, with its old learning points `<grade>_<code>_P<n>`; the content registry
 * carries its modules (ids « 00 », « 01 »…) and its boss-final questions with their answer key. Nothing on the
 * server is special to it: this test proves the existing importers and endpoints take it as it is.
 */
class LegacyLessonImportTest extends TestCase
{
    use RefreshDatabase;

    private function curriculum(): array
    {
        return ['grades' => [[
            'code' => '6e', 'name' => 'Sixième', 'level' => 'college', 'order' => 0, 'active' => true,
            'chapters' => [[
                'code' => 'nombres_calculs', 'title' => 'Nombres et calculs', 'order' => 0, 'topics' => [],
                'units' => [['code' => 'fractions-et-quotients', 'title' => 'Fractions et quotients', 'order' => 0]],
                'lessons' => [
                    [
                        'code' => 'fractions', 'officialObjectCode' => null, 'title' => 'Fractions', 'description' => null,
                        'status' => 'available', 'durationMinutes' => null, 'order' => 0, 'unitCode' => 'fractions-et-quotients',
                        'kind' => 'legacy', 'titleSource' => 'editorial', 'prerequisiteLessonCodes' => [],
                        'learningPoints' => [
                            ['code' => '6e_fractions_P1', 'title' => 'Partager', 'order' => 1, 'prerequisites' => []],
                            ['code' => '6e_fractions_P2', 'title' => 'Numérateur', 'order' => 2, 'prerequisites' => []],
                        ],
                    ],
                    [
                        'code' => 'fraction-et-division', 'officialObjectCode' => null, 'title' => 'Fraction et division',
                        'description' => null, 'status' => 'coming_soon', 'durationMinutes' => 45, 'order' => 1,
                        'unitCode' => 'fractions-et-quotients', 'kind' => 'lesson', 'titleSource' => 'editorial',
                        'prerequisiteLessonCodes' => [],
                        'learningPoints' => [['code' => '6e_fraction-et-division_P1', 'title' => 'Quotient', 'order' => 1, 'prerequisites' => []]],
                    ],
                ],
            ]],
        ]]];
    }

    private function registry(): array
    {
        return [
            'lessons' => [[
                'code' => 'fractions', 'grade' => '6e',
                'modules' => [
                    ['code' => '00', 'number' => 0, 'slug' => 'mission-de-depart', 'title' => 'Mission de départ', 'description' => null, 'stage' => 'prerequisite_check', 'estimatedMin' => 4, 'difficulty' => 1, 'teachesLearningPointCodes' => null],
                    ['code' => '01', 'number' => 1, 'slug' => 'partage-impossible', 'title' => 'Partage', 'description' => null, 'stage' => 'discovery', 'estimatedMin' => 8, 'difficulty' => 1, 'teachesLearningPointCodes' => ['6e_fractions_P1']],
                    ['code' => '10', 'number' => 10, 'slug' => 'la-mission-du-partage', 'title' => 'Boss', 'description' => null, 'stage' => 'evaluation', 'estimatedMin' => 10, 'difficulty' => 3, 'teachesLearningPointCodes' => null],
                ],
            ]],
            'exercises' => [],
            'items' => [[
                'lessonCode' => 'fractions', 'itemKey' => 'final_test:fractions:final:boss-1', 'sourceKind' => 'final_test',
                'exerciseCode' => null, 'questionId' => 'boss-1', 'templateKey' => null, 'difficulty' => 3, 'cognitiveDemand' => null,
                'answerType' => 'choice', 'title' => null, 'learningPoints' => [['code' => '6e_fractions_P1', 'role' => 'primary']],
                'answerKey' => ['correct' => 2, 'optionCount' => 4], 'evaluation' => 'server', 'contentVersion' => 'v1',
            ]],
        ];
    }

    private function student(): User
    {
        return User::factory()->create(['role' => User::ROLE_STUDENT, 'grade' => '6e']);
    }

    public function test_a_legacy_lesson_is_imported_published_in_its_unit_with_its_old_learning_points(): void
    {
        (new CurriculumImporter)->import($this->curriculum());

        $lesson = Lesson::where('code', 'fractions')->firstOrFail();
        $this->assertSame('legacy', $lesson->kind);
        $this->assertSame(Lesson::PUB_PUBLISHED, $lesson->publication_status);
        $this->assertSame('fractions-et-quotients', $lesson->unit?->code);
        $this->assertFalse($lesson->isSynthesis());
        $this->assertSame(['6e_fractions_P1', '6e_fractions_P2'], LearningPoint::where('lesson_id', $lesson->id)->orderBy('order')->pluck('code')->all());
    }

    public function test_a_student_saves_the_progress_of_a_legacy_lesson_by_its_old_module_ids(): void
    {
        (new CurriculumImporter)->import($this->curriculum());
        app(ContentRegistryImporter::class)->import($this->registry());
        $student = $this->student();

        $this->actingAs($student, 'sanctum')->putJson('/api/v1/lessons/fractions/progress', [
            'completedModules' => ['00', '01'], 'currentModule' => 1, 'status' => 'in_progress',
            'lastActivityAt' => now()->toIso8601String(),
        ])->assertOk()->assertJsonPath('progress.completedModules', ['00', '01']);

        $this->assertSame(['00', '01'], StudentLessonProgress::where('user_id', $student->id)->value('completed_modules'));
    }

    public function test_its_boss_final_answer_is_judged_by_the_server_and_a_teacher_writes_nothing(): void
    {
        (new CurriculumImporter)->import($this->curriculum());
        app(ContentRegistryImporter::class)->import($this->registry());
        $this->assertSame(1, AssessmentItem::where('item_key', 'final_test:fractions:final:boss-1')->count());

        // The old payload: the client's verdict and its points, and the picked option — the server judges the pick.
        $payload = fn (bool $isCorrect, int $picked, string $attempt) => [
            'questionCode' => 'boss-1', 'attemptId' => $attempt, 'isCorrect' => $isCorrect,
            'learningPointCodes' => ['6e_fractions_P1'], 'answer' => ['picked' => $picked],
        ];
        $student = $this->student();
        $this->actingAs($student, 'sanctum')->postJson('/api/v1/lessons/fractions/evidence', $payload(true, 2, 'a-1'))
            ->assertCreated()->assertJsonPath('outcome', 'correct');
        // A client that claims « correct » for a wrong pick is overruled.
        $this->actingAs($student, 'sanctum')->postJson('/api/v1/lessons/fractions/evidence', $payload(true, 0, 'a-2'))
            ->assertCreated()->assertJsonPath('outcome', 'incorrect');

        $teacher = User::factory()->create(['role' => User::ROLE_TEACHER]);
        $this->actingAs($teacher, 'sanctum')->postJson('/api/v1/lessons/fractions/evidence', $payload(true, 2, 't-1'))->assertForbidden();
        $this->actingAs($teacher, 'sanctum')->putJson('/api/v1/lessons/fractions/progress', [
            'completedModules' => ['00'], 'currentModule' => 0, 'status' => 'in_progress', 'lastActivityAt' => now()->toIso8601String(),
        ])->assertForbidden();
    }

    public function test_an_old_row_of_the_same_code_in_another_chapter_of_its_grade_is_moved_not_duplicated(): void
    {
        // The old site's database files its lessons under ITS chapters; the net files the same code elsewhere. The API
        // finds a lesson by its code alone, so a second row would split a lesson in two: the old one is taken and moved,
        // and its students' progress follows it.
        $grade = Grade::create(['code' => '6e', 'name' => 'Sixième', 'level' => 'college', 'order' => 0, 'is_active' => true]);
        $oldChapter = Chapter::create(['grade_id' => $grade->id, 'code' => 'ancien_chapitre', 'title' => 'Ancien', 'order' => 9]);
        $old = Lesson::create([
            'chapter_id' => $oldChapter->id, 'code' => 'fractions', 'title' => 'Fractions (ancien)', 'description' => null,
            'status' => 'available', 'order' => 3, 'kind' => 'lesson', 'publication_status' => Lesson::PUB_PUBLISHED,
        ]);
        $student = $this->student();
        StudentLessonProgress::create(['user_id' => $student->id, 'lesson_id' => $old->id, 'completed_modules' => ['01'], 'status' => 'in_progress', 'last_activity_at' => now()]);

        $summary = (new CurriculumImporter)->import($this->curriculum());

        $this->assertSame(1, Lesson::where('code', 'fractions')->count());
        $this->assertContains('6e/fractions', $summary['lessons']['updated']);
        $moved = Lesson::where('code', 'fractions')->firstOrFail();
        $this->assertSame($old->id, $moved->id);
        $this->assertSame('nombres_calculs', $moved->chapter->code);
        $this->assertSame('legacy', $moved->kind);
        $this->assertSame(['01'], StudentLessonProgress::where('lesson_id', $moved->id)->value('completed_modules'));

        // a code in ANOTHER grade is another lesson: never taken
        $otherGrade = Grade::create(['code' => '5e', 'name' => 'Cinquième', 'level' => 'college', 'order' => 1, 'is_active' => true]);
        $otherChapter = Chapter::create(['grade_id' => $otherGrade->id, 'code' => 'x', 'title' => 'X', 'order' => 0]);
        $foreign = Lesson::create([
            'chapter_id' => $otherChapter->id, 'code' => 'fraction-et-division', 'title' => 'Autre', 'description' => null,
            'status' => 'available', 'order' => 0, 'kind' => 'lesson', 'publication_status' => Lesson::PUB_PUBLISHED,
        ]);
        (new CurriculumImporter)->import($this->curriculum());
        $this->assertSame($otherChapter->id, $foreign->fresh()->chapter_id);
    }
}
