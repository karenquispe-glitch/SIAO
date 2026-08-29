<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExternalSedesCache extends Model
{
    protected $table = 'external_sedes_cache';

    protected $fillable = [
        'external_id',
        'external_code',
        'name',
        'city',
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
}
