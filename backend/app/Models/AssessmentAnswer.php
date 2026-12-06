<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['assessment_id', 'assessment_indicator_id', 'answer'])]
class AssessmentAnswer extends Model
{
    use HasFactory;

    protected function answer(): Attribute
    {
        return Attribute::make(
            get: fn (mixed $value) => $value === null ? null : json_decode($value, true),
            set: fn (mixed $value) => $value === null ? null : json_encode($value, JSON_UNESCAPED_UNICODE),
        );
    }

    public function assessment(): BelongsTo
    {
        return $this->belongsTo(Assessment::class);
    }

    public function indicator(): BelongsTo
    {
        return $this->belongsTo(AssessmentIndicator::class, 'assessment_indicator_id');
    }
}
