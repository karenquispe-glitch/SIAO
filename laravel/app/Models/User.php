<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\SoftDeletes;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'name',
        'email',
        'password',
        'status',
        'last_login_at',
        'last_login_ip',
        'failed_login_attempts',
        'locked_until',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'last_login_at' => 'datetime',
        'locked_until' => 'datetime',
        'failed_login_attempts' => 'integer',
    ];

    public function roles()
    {
        return $this->belongsToMany(Role::class, 'role_user')
                    ->withPivot('is_primary', 'assigned_by', 'assigned_at')
                    ->withTimestamps();
    }

    public function permissions()
    {
        return $this->roles->flatMap(function ($role) {
            return $role->permissions;
        })->unique('id');
    }

    public function primaryRole()
    {
        return $this->roles()->wherePivot('is_primary', true)->first() ?? $this->roles()->first();
    }

    public function hasRole(string $roleCode): bool
    {
        return $this->roles->contains('code', $roleCode);
    }

    public function hasAnyRole(array $roleCodes): bool
    {
        return $this->roles->contains(function ($role) use ($roleCodes) {
            return in_array($role->code, $roleCodes);
        });
    }

    public function hasPermission(string $permissionCode): bool
    {
        return $this->permissions()->contains('code', $permissionCode);
    }

    public function hasAnyPermission(array $permissionCodes): bool
    {
        return $this->permissions()->contains(function ($permission) use ($permissionCodes) {
            return in_array($permission->code, $permissionCodes);
        });
    }

    public function isLocked(): bool
    {
        return $this->locked_until && $this->locked_until->isFuture();
    }

    public function isActive(): bool
    {
        return $this->status === 'activo' && !$this->isLocked();
    }
}
