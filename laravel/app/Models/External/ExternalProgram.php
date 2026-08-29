<?php

namespace App\Models\External;

class ExternalProgram extends ExternalReadOnlyModel
{
    protected $table = 'ext_programs';
    protected $primaryKey = 'external_program_id';
}
