<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Default Database Connection Name
    |--------------------------------------------------------------------------
    |
    | SIAO uses 'siao' (DB_CONNECTION) as the primary read/write connection
    | for internal accounts, active campus session state, expedientes, audit,
    | document tracking, tasks, alerts, and local program configs.
    |
    */

    'default' => env('DB_CONNECTION', 'siao'),

    /*
    |--------------------------------------------------------------------------
    | Database Connections
    |--------------------------------------------------------------------------
    |
    | Here are each of the database connections setup for SIAO.
    | - 'siao': Read & Write connection for SIAO internal engine.
    | - 'external': Strictly READ-ONLY connection to official Institutional ERP.
    |
    */

    'connections' => [

        // 1. SIAO Primary Database (Read & Write)
        'siao' => [
            'driver' => 'pgsql',
            'url' => env('DATABASE_URL'),
            'host' => env('DB_HOST', '127.0.0.1'),
            'port' => env('DB_PORT', '5432'),
            'database' => env('DB_DATABASE', 'siao_db'),
            'username' => env('DB_USERNAME', 'siao_user'),
            'password' => env('DB_PASSWORD', ''),
            'charset' => 'utf8',
            'prefix' => '',
            'prefix_indexes' => true,
            'search_path' => 'public',
            'sslmode' => 'prefer',
        ],

        // 2. External Institutional Database (Strictly READ-ONLY)
        'external' => [
            'driver' => 'mysql',
            'url' => env('EXTERNAL_DATABASE_URL'),
            'host' => env('EXTERNAL_DB_HOST', '127.0.0.1'),
            'port' => env('EXTERNAL_DB_PORT', '3306'),
            'database' => env('EXTERNAL_DB_DATABASE', 'institucional_erp_db'),
            'username' => env('EXTERNAL_DB_USERNAME', 'siao_readonly_user'),
            'password' => env('EXTERNAL_DB_PASSWORD', ''),
            'unix_socket' => env('EXTERNAL_DB_SOCKET', ''),
            'charset' => 'utf8mb4',
            'collation' => 'utf8mb4_unicode_ci',
            'prefix' => '',
            'prefix_indexes' => true,
            'strict' => true,
            'engine' => null,
            'options' => extension_loaded('pdo_mysql') ? array_filter([
                PDO::MYSQL_ATTR_SSL_CA => env('MYSQL_ATTR_SSL_CA'),
            ]) : [],
        ],

    ],

    /*
    |--------------------------------------------------------------------------
    | Migration Repository Table
    |--------------------------------------------------------------------------
    */
    'migrations' => 'migrations',

];
