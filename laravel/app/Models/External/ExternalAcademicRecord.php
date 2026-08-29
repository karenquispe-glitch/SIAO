<?php

namespace App\Models\External;

class ExternalAcademicRecord extends ExternalReadOnlyModel
{
    protected $table = 'ext_academic_records';
    protected $primaryKey = 'external_record_id';
}
