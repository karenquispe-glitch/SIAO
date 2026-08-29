<?php

namespace App\Models\External;

use Illuminate\Database\Eloquent\Model;
use Exception;

abstract class ExternalReadOnlyModel extends Model
{
    /**
     * Explicit connection to the External Institutional Database.
     */
    protected $connection = 'external';

    /**
     * Prevent model creation.
     */
    public static function create(array $attributes = [])
    {
        throw new Exception("ACCESO DENEGADO: La Base de Datos Externa Institucional es de solo consulta. SIAO no puede modificar datos oficiales.");
    }

    /**
     * Prevent model saving.
     */
    public function save(array $options = [])
    {
        throw new Exception("ACCESO DENEGADO: La Base de Datos Externa Institucional es de solo consulta. SIAO no puede modificar datos oficiales.");
    }

    /**
     * Prevent model update.
     */
    public function update(array $attributes = [], array $options = [])
    {
        throw new Exception("ACCESO DENEGADO: La Base de Datos Externa Institucional es de solo consulta. SIAO no puede modificar datos oficiales.");
    }

    /**
     * Prevent model deletion.
     */
    public function delete()
    {
        throw new Exception("ACCESO DENEGADO: La Base de Datos Externa Institucional es de solo consulta. SIAO no puede modificar datos oficiales.");
    }
}
