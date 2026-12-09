<?php

return [
    'ai' => [
        'provider' => env('AI_PROVIDER', 'openrouter'),
    ],
    'openrouter' => [
        'key' => env('OPENROUTER_API_KEY'),
        'model' => env('OPENROUTER_MODEL', 'openrouter/free'),
        'endpoint' => env('OPENROUTER_ENDPOINT', 'https://openrouter.ai/api/v1/chat/completions'),
        'timeout' => (int) env('OPENROUTER_TIMEOUT', 45),
    ],
    'openai' => [
        'key' => env('OPENAI_API_KEY'),
        'model' => env('OPENAI_MODEL', 'gpt-6-luna'),
        'radar_model' => env('OPENAI_RADAR_MODEL', 'gpt-6.2-astra'),
        'timeout' => (int) env('OPENAI_TIMEOUT', 35),
        'radar_timeout' => (int) env('OPENAI_RADAR_TIMEOUT', 55),
    ],
    'tavily' => [
        'key' => env('TAVILY_API_KEY'),
        'endpoint' => env('TAVILY_ENDPOINT', 'https://api.tavily.com/search'),
        'timeout' => (int) env('TAVILY_TIMEOUT', 25),
        'max_results' => (int) env('TAVILY_MAX_RESULTS', 6),
    ],
];
