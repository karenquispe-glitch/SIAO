<?php

namespace App\Models\External;

class ExternalEnrollment extends ExternalReadOnlyModel
{
    protected $table = 'ext_enrollments';
    protected $primaryKey = 'external_enrollment_id';
}
