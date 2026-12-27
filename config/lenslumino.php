<?php

// Copy shown on the landing page and the main site.
return [

    'problems' => [
        [
            'title' => 'Sales Have Dropped',
            'text' => 'Posts are going up and ads are running, yet orders and inquiries are not coming in like before.',
        ],
        [
            'title' => 'Content Doesn’t Give a Reason to Buy',
            'text' => 'Content shows the product or service, but misses the buyer’s core questions: why buy, and why from you.',
        ],
        [
            'title' => 'Ad Spend With No Results',
            'text' => 'Often the issue isn’t the ad setup — it’s the creative. A weak hook makes viewers scroll away in seconds.',
        ],
        [
            'title' => 'Inconsistent Posting',
            'text' => 'Busy schedules leave your page quiet for weeks, and customers forget your brand.',
        ],
        [
            'title' => 'No Brand Value',
            'text' => 'Customers haggle over price because your page looks no different from ten competitors.',
        ],
        [
            'title' => 'Inconsistent Visual Design',
            'text' => 'Every post uses different colors, fonts, and styles, so buyers never form a clear brand impression.',
        ],
    ],

    'services' => [
        [
            'title' => 'Content Marketing',
            'tagline' => 'Driving real sales through strategic content',
            'text' => 'Scripting, shooting, and editing. Sales, Review, Story-based, and OVC content, reels, and product photography.',
            'icon' => '<path d="M4 7h11v10H4zM15 10l5-3v10l-5-3"/>',
        ],
        [
            'title' => 'Branding & Graphic Design',
            'tagline' => '',
            'text' => 'Logos, brand colors & style guides, social media posts, cover designs, and ad copy visuals.',
            'icon' => '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5S14 15 15 15h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7.5" r="1.2"/><circle cx="15" cy="8" r="1.2"/>',
        ],
        [
            'title' => 'Social Media Management',
            'tagline' => 'Growing page reach and real engagement',
            'text' => 'Content calendar, consistent posting, captions, and full page setup — all handled for you.',
            'icon' => '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
        ],
        [
            'title' => 'Business Growth Consultancy',
            'tagline' => '',
            'text' => 'Business audit, content audit, growth roadmap, and complete marketing strategy.',
            'icon' => '<path d="M4 19h16M6 15l4-4 3 3 5-6M14 8h4v4"/>',
        ],
        [
            'title' => 'Meta Ads Service',
            'tagline' => '',
            'text' => 'Facebook & Instagram ad setup, audience targeting, budgeting, and regular performance reports.',
            'icon' => '<path d="M4 10v4h3l6 4V6L7 10zM17 9a4 4 0 0 1 0 6"/>',
        ],
    ],

    'cases' => [
        [
            'title' => 'Fashion Page',
            'work' => 'Product Photography & Reels',
        ],
        [
            'title' => 'Student Consultancy',
            'work' => 'Student Success Story Videos',
        ],
        [
            'title' => 'Travel Agency',
            'work' => 'Tour Package Reels & Meta Ads',
        ],
    ],

    'partners' => [
        ['Brand 1', 'Hair Care'],
        ['Brand 2', 'Clothing'],
        ['Brand 3', 'Skincare'],
        ['Brand 4', 'Gadgets'],
        ['Brand 5', 'Food'],
        ['Brand 6', 'Home Decor'],
        ['Brand 7', 'Clothing'],
        ['Brand 8', 'Skincare'],
    ],

    // Portal and dashboard scripts share one scope, so this order matters.
    'app_scripts' => [
        'js/app/shared.js',
        'js/app/dashboard.js',
        'js/app/sales.js',
        'js/app/cms.js',
        'js/app/admin.js',
        'js/app/design.js',
        'js/app/content.js',
        'js/app/boot.js',
    ],

    // Latin to Bengali numerals.
    'digits' => ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'],

    // Starting values for everything the team can change from the dashboard.
    // Items the guide still marks as open (KPI numbers, stage times, prices) live here on purpose.
    'defaults' => [
        'offer' => 'default',
        'telegram' => false,
        'target' => ['amt' => 100000, 'rw' => 'BDT 5,000 bonus & Best Sales Certificate'],
        // Per day: designer, editor, editor minimum, cinematographer, script writer. camd is shoot days a month.
        'kpi' => ['d' => 8, 'c' => 2, 'cm' => 1, 'cam' => 1, 'camd' => 20, 'sw' => 3],
        'stage_days' => [1, 1, 2, 1],
        'design_capacity' => 15,
        'design_plan' => null,
        'discipline' => ['per' => 3, 'max' => 3, 'pun' => ['Warning', 'Warning', 'Red Alert: CEO Review']],
        'projects' => ['LensLumino', 'Grow Wave', 'HH', 'BuzzBlu'],
        'wallets' => ['LensLumino bKash (Merchant)', 'Grow Wave Agency', 'BuzzBlu bKash', 'Cash in Hand', 'Fabian (Personal)'],
        'card_fee' => 0,
        'sub_warning' => 0,
        'renewals' => [],
        'company' => ['phone' => '', 'whatsapp' => '', 'bkash' => '', 'nagad' => '', 'email' => 'hello@lenslumino.com', 'address' => 'Shonir Akhra, Dhaka'],
        // name, price, kind. The kind decides which production work a paid package creates.
        'services' => [
            ['Regular Post Design', 500, 'post'],
            ['Ad Copy Design', 800, 'ad'],
            ['Motion Graphics', 2500, 'motion'],
            ['Promotional Content / Reel', 3000, 'video'],
            ['Social Media Management (Monthly)', 8000, 'other'],
            ['Meta Ads Management (Monthly)', 5000, 'other'],
            ['Business Audit & Consultation', 3000, 'other'],
        ],
    ],

];
