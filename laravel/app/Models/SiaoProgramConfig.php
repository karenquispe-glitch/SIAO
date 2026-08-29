<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiaoProgramConfig extends Model
{
    protected $table = 'siao_program_configs';

    protected $fillable = [
        'external_program_id',
        'documentary_requirements',
        'deadlines_config',
        'tracking_responsibles',
        'templates_config',
        'alerts_config',
        'automation_triggers',
        'notes',
    ];

    protected $casts = [
        'documentary_requirements' => 'array',
        'deadlines_config' => 'array',
        'tracking_responsibles' => 'array',
        'templates_config' => 'array',
        'alerts_config' => 'array',
        'automation_triggers' => 'array',
    ];

    public function programCache()
    {
        return $this->belongsTo(ExternalProgramsCache::class, 'external_program_id', 'external_id');
    }
}
