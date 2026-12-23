<?php

namespace App\Models;

use App\Models\Concerns\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


/**
 * Specialty-specific assessment linked to a SpecialtyProfile. Uses the
 * shared form/template engine — assessment_type references a FormTemplate
 * and responses stores the structured field data.
 */
class SpecialtyAssessment extends Model
{
    use HasUuid;

    protected $guarded = ['id'];

    protected $casts = [
        'responses' => 'array',
        'assessed_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    const STATUS_DRAFT = 'draft';

    const STATUS_COMPLETED = 'completed';

    const STATUS_FINALIZED = 'finalized';

    public function specialtyProfile(): BelongsTo
    {
        return $this->belongsTo(SpecialtyProfile::class, 'specialty_profile_id');
    }

    public function formTemplate(): BelongsTo
    {
        return $this->belongsTo(FormTemplate::class, 'form_template_id');
    }
}
