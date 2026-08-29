<?php

namespace App\Models\External;

class ExternalStudent extends ExternalReadOnlyModel
{
    protected $table = 'ext_students';
    protected $primaryKey = 'external_student_id';
}
