<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Le prix INFORMATIF d'une version d'offre, et la durée qu'une activation
 * accorde. La plateforme n'encaisse rien (voir la migration).
 */
class PlanPrice extends Model
{
    use HasFactory;

    public const INTERVAL_MONTH = 'month';

    public const INTERVAL_YEAR = 'year';

    public const INTERVAL_ONE_TIME = 'one_time';

    public const INTERVALS = [self::INTERVAL_MONTH, self::INTERVAL_YEAR, self::INTERVAL_ONE_TIME];

    public const STATUS_ACTIVE = 'active';

    public const STATUS_INACTIVE = 'inactive';

    /** Une ÉTAPE : le prix vendu jusqu'à `sold_until` (ou à `places` élèves, s'il y en a), avant l'étape suivante puis le prix `active`. */
    public const STATUS_STEP = 'step';

    public const STATUSES = [self::STATUS_ACTIVE, self::STATUS_INACTIVE, self::STATUS_STEP];

    protected $fillable = [
        'plan_version_id',
        'currency',
        'amount_cents',
        'billing_interval',
        'interval_count',
        'duration_days',
        'trial_days',
        'status',
        'provider_price_id',
        'access_until',
        'sold_until',
        'places',
    ];

    protected $attributes = [
        'currency' => 'EUR',
        'amount_cents' => 0,
        'billing_interval' => self::INTERVAL_YEAR,
        'interval_count' => 1,
        'trial_days' => 0,
        'status' => self::STATUS_ACTIVE,
    ];

    protected function casts(): array
    {
        return [
            'amount_cents' => 'integer',
            'interval_count' => 'integer',
            'duration_days' => 'integer',
            'trial_days' => 'integer',
            'access_until' => 'date',
            'sold_until' => 'date',
            'places' => 'integer',
        ];
    }

    public function version(): BelongsTo
    {
        return $this->belongsTo(PlanVersion::class, 'plan_version_id');
    }

    /**
     * Combien de jours une activation dure sous ce prix. `one_time` sans
     * durée explicite = sans terme (null).
     */
    public function durationDays(): ?int
    {
        if ($this->access_until !== null && $this->billing_interval === self::INTERVAL_ONE_TIME) {
            return max(0, (int) ceil(Carbon::now()->diffInDays(self::endOf($this->access_until), false)));
        }
        if ($this->duration_days !== null) {
            return $this->duration_days;
        }

        return match ($this->billing_interval) {
            self::INTERVAL_MONTH => 30 * max(1, $this->interval_count),
            self::INTERVAL_YEAR => 365 * max(1, $this->interval_count),
            default => null,
        };
    }

    /** La fin de l'accès que ce prix vend à une date fixe : le dernier jour est ouvert en entier. Null : une durée. */
    public function accessEnd(): ?Carbon
    {
        return $this->access_until !== null && $this->billing_interval === self::INTERVAL_ONE_TIME ? self::endOf($this->access_until) : null;
    }

    /** Ce prix se vend-il encore ? Ni une étape passée, ni un accès dont la date est derrière nous. */
    public function isOnSale(): bool
    {
        $last = $this->status === self::STATUS_STEP ? $this->sold_until : $this->access_until;

        return $last === null || self::endOf($last)->isFuture();
    }

    /** La dernière seconde d'un jour, heure de Paris, rendue dans le fuseau de l'application. */
    public static function endOf(Carbon $day): Carbon
    {
        return Carbon::parse($day->toDateString(), (string) config('app.school_timezone', 'Europe/Paris'))
            ->endOfDay()->startOfSecond()->setTimezone(config('app.timezone'));
    }
}
