<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * Un code d'association : un code, N places, une date limite de saisie, un accès offert jusqu'à une date.
 * Voir la migration create_association_codes_tables et App\Domain\Access\Association.
 */
class AssociationCode extends Model
{
    public const STATUS_ACTIVE = 'active';

    public const STATUS_STOPPED = 'stopped';

    protected $fillable = [
        'association_name',
        'code_hash',
        'code_hint',
        'code_secret',
        'seats',
        'seats_used',
        'redeem_until',
        'access_until',
        'status',
        'stopped_at',
        'created_by',
        // Un code né d'un achat de groupe (GroupOfferService) : qui a payé, pour qui, combien, par quel paiement.
        'buyer_id',
        'audience',
        'amount_cents',
        'payment_reference',
    ];

    protected $hidden = ['code_hash', 'code_secret'];

    protected function casts(): array
    {
        return [
            'code_secret' => 'encrypted',
            'seats' => 'integer',
            'seats_used' => 'integer',
            'redeem_until' => 'date',
            'access_until' => 'date',
            'stopped_at' => 'datetime',
        ];
    }

    public function redemptions(): HasMany
    {
        return $this->hasMany(AssociationCodeRedemption::class);
    }

    public function isStopped(): bool
    {
        return $this->status === self::STATUS_STOPPED;
    }

    /** La saisie est-elle encore possible à cette date ? Le dernier jour est inclus (heure de Paris). */
    public function isExpired(?Carbon $now = null): bool
    {
        $now ??= Carbon::now();

        return $now->greaterThanOrEqualTo(self::dayAfter($this->redeem_until));
    }

    public function isFull(): bool
    {
        return $this->seats_used >= $this->seats;
    }

    /** Le terme du droit écrit : le lendemain du dernier jour, à minuit — le dernier jour reste ouvert en entier. */
    public function accessExpiresAt(): Carbon
    {
        return self::dayAfter($this->access_until);
    }

    /** Minuit, heure de Paris, au lendemain d'une date — rendu dans le fuseau de l'application. */
    private static function dayAfter(Carbon $date): Carbon
    {
        $tz = (string) config('app.school_timezone', 'Europe/Paris');

        return Carbon::parse($date->toDateString(), $tz)->addDay()->startOfDay()->setTimezone(config('app.timezone'));
    }
}
