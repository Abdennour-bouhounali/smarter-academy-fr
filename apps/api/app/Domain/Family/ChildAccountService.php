<?php

namespace App\Domain\Family;

use App\Domain\Classroom\StudentCredentials;
use App\Domain\Identity\LegalConsent;
use App\Models\ParentalConsent;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Le parent crée le compte de son enfant (PARENT_SPACE.md §2quater) : un prénom, une classe, une date de naissance.
 * Ce geste EST son accord. L'enfant n'a ni adresse ni mot de passe : il entre avec un code d'accès (AccessCode) que le
 * parent lui donne. Son identifiant interne a la forme d'une adresse sans boîte aux lettres (User::hasSchoolLogin),
 * donc aucun courriel ne part jamais vers lui.
 */
class ChildAccountService
{
    /**
     * @param  array{firstName: string, grade: string, birthDate: string}  $child
     * @return array{student: User, code: string}
     */
    public function create(User $parent, array $child): array
    {
        return DB::transaction(function () use ($parent, $child) {
            $code = AccessCode::fresh();

            $student = new User([
                'first_name' => $child['firstName'],
                'email' => StudentCredentials::uniqueLogin("p{$parent->id}"),
                'role' => User::ROLE_STUDENT,
                'grade' => $child['grade'],
                ...LegalConsent::current()->attributes(),
            ]);
            $student->birth_date = $child['birthDate'];
            $student->email_verified_at = Carbon::now();
            $student->consent_status = User::CONSENT_GRANTED;
            $student->access_code_hash = $code['hash'];
            $student->save();

            $version = (string) config('family.consent_version');
            ParentalConsentService::link($parent, $student, $version);
            ParentalConsent::create([
                'student_id' => $student->id,
                'parent_id' => $parent->id,
                'guardian_email' => mb_strtolower((string) $parent->email),
                'kind' => ParentalConsent::KIND_CONSENT,
                'status' => ParentalConsent::STATUS_GRANTED,
                'method' => ParentalConsent::METHOD_PARENT_CREATED,
                'consent_version' => $version,
                'requested_at' => Carbon::now(),
                'decided_at' => Carbon::now(),
            ]);

            return ['student' => $student, 'code' => $code['code']];
        });
    }

    /** Un nouveau code remplace l'ancien : c'est la seule façon de le « relire ». Les sessions ouvertes restent. */
    public function reissueCode(User $student): string
    {
        $code = AccessCode::fresh();
        $student->forceFill(['access_code_hash' => $code['hash']])->save();

        return $code['code'];
    }
}
