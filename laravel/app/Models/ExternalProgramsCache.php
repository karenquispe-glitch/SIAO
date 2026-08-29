<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExternalProgramsCache extends Model
{
    protected $table = 'external_programs_cache';

    protected $fillable = [
        'external_id',
        'external_code',
        'external_sede_id',
        'name',
        'modality',
        'level',
        'status',
        'source_system',
        'last_synced_at',
        'is_active',
        'raw_metadata',
    ];

    protected $casts = [
        'last_synced_at' => 'datetime',
        'is_active' => 'boolean',
        'raw_metadata' => 'array',
    ];

    public function siaoConfig()
    {
        return $this->hasOne(SiaoProgramConfig::class, 'external_program_id', 'external_id');
    }
}
