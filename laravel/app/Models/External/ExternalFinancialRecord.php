<?php

namespace App\Models\External;

class ExternalFinancialRecord extends ExternalReadOnlyModel
{
    protected $table = 'ext_financial_records';
    protected $primaryKey = 'external_financial_id';
}
