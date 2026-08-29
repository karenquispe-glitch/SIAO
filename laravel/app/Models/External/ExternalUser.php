<?php

namespace App\Models\External;

class ExternalUser extends ExternalReadOnlyModel
{
    protected $table = 'ext_users';
    protected $primaryKey = 'external_id';
}
