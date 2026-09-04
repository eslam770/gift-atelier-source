import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';
import { db } from '../config/db.js';
import { env } from '../config/env.js';

const u = (id: string, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const daysAgo = (d: number, h = 0) => {
  const date = new Date(Date.now() - d * 86400000 - h * 3600000);
  return date.toISOString().slice(0, 19).replace('T', ' ');
};

function count(table: string): number {
  return (db.prepare(`SELECT COUNT(*) as c FROM ${table}`).get() as { c: number }).c;
}

export async function seed(): Promise<void> {
  if (count('users') > 0) {
    console.log('المكتبة تحتوي على بيانات مسبقاً — تم تخطي البذر.');
    return;
  }

  const tx = db.transaction(() => {
    const adminHash = bcrypt.hashSync(env.ADMIN_PASSWORD, 10);
    const customerHash = bcrypt.hashSync('customer123', 10);

    db.prepare(
      `INSERT INTO users (name, email, phone, password_hash, role) VALUES (?,?,?,?,?)`
    ).run(env.ADMIN_NAME, env.ADMIN_EMAIL, '+966500000001', adminHash, 'admin');

    db.prepare(
      `INSERT INTO users (name, email, phone, password_hash, role) VALUES (?,?,?,?,?)`
    ).run('عميل تجريبي', 'customer@example.com', '+966500000002', customerHash, 'customer');

    const insCategory = db.prepare(
      `INSERT INTO categories (name, slug, description, image, icon, sort_order) VALUES (?,?,?,?,?,?)`
    );
    const cat = {
      gifts: insCategory.run(
        'هدايا',
        'gifts',
        'هدايا مختارة بعناية لكل المناسبات',
        u('photo-1549465220-1a8b9238cd48', 1200),
        'gift',
        1
      ).lastInsertRowid as number,
      books: insCategory.run(
        'كتب',
        'books',
        'إصدارات مميزة وطبعات فاخرة',
        u('photo-1513201099705-a9746e1e201f', 1200),
        'book-open',
        2
      ).lastInsertRowid as number,
      stationery: insCategory.run(
        'قرطاسية',
        'stationery',
        'أدوات كتابة وتصميم مخصصة',
        u('photo-1600093463592-8e36ae95ef56', 1200),
        'pen-tool',
        3
      ).lastInsertRowid as number,
      decor: insCategory.run(
        'ديكور المنزل',
        'home-decor',
        'لمسات دافئة تزين بيتك',
        u('photo-1499728603263-13726abce5fd', 1200),
        'home',
        4
      ).lastInsertRowid as number,
    };

    const insProduct = db.prepare(
      `INSERT INTO products (name, slug, description, details, price, old_price, images, category_id, stock, is_active, is_featured)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`
    );

    const P = (
      name: string,
      slug: string,
      description: string,
      details: string,
      price: number,
      oldPrice: number | null,
      images: string[],
      categoryId: number,
      stock: number,
      featured = false
    ) =>
      insProduct.run(
        name,
        slug,
        description,
        details,
        price,
        oldPrice,
        JSON.stringify(images),
        categoryId,
        stock,
        1,
        featured ? 1 : 0
      );

    P(
      'صندوق الهدايا الفاخر',
      'luxury-gift-box',
      'صندوق أنيق بتصميم راقٍ، مملوء بمفاجآت مختارة بعناية لكل مناسبة. غلاف فاخر وتغليف يدوي يليق بأجمل اللحظات.',
      'يتضمن: تغليف فاخر يدوي، بطاقة تهنئة مخصصة، اختيار من مجموعتنا، شريط ساتان.',
      249,
      299,
      [
        u('photo-1549465220-1a8b9238cd48'),
        u('photo-1513885535751-8b9238bd345a'),
        u('photo-1516466723877-e4ec1d736c8a'),
      ],
      cat.gifts,
      12,
      true
    );

    P(
      'باقة ورد مخصصة',
      'custom-flower-bouquet',
      'باقة زهور طازجة منسّقة يدوياً حسب ذوقك، مع لمسات من الألوان المفضلة لديك ورسالة مرفقة.',
      'تنسيق يدوي، بطاقة مرفقة، ألوان قابلة للتخصيص، توصيل في نفس اليوم.',
      189,
      null,
      [u('photo-1523292562811-8fa7962a78c8'), u('photo-1531346878377-a5be20888e57')],
      cat.gifts,
      8
    );

    P(
      'علبة الشموع العطرية',
      'scented-candles-set',
      'ثلاث شموع معطرة بروائح هادئة في علبة هدايا أنيقة، تمنح المكان أجواء دافئة ومريحة.',
      'روائح: فانيليا، خشب الصندل، زهر البرتقال. 80 ساعة احتراق لكل شمعة.',
      129,
      159,
      [u('photo-1519378058457-4c29a0a2efac'), u('photo-1503602642458-232111445657')],
      cat.gifts,
      20
    );

    P(
      'سلة هدايا الذوّاقة',
      'gourmet-gift-basket',
      'سلة فاخرة من الشوكولاتة والمكسرات والحلويات الفاخرة، مثالية لضيافة راقية أو إهداء مناسبات خاصة.',
      'محتويات مختارة بعناية، سلة خوص طبيعية، إمكانية إضافة رسالة.',
      299,
      349,
      [u('photo-1516410529446-2c777cb7366d'), u('photo-1524578271613-d550eacf6090')],
      cat.gifts,
      6,
      true
    );

    P(
      'طقم هدايا عناية فاخر',
      'luxury-care-set',
      'مجموعة عناية شخصية فاخرة بمنتجات طبيعية، مغلّفة بأناقة في علبة هدية مميزة.',
      'منتجات طبيعية مختارة، علبة هدية أنيقة، مثالية للمناسبات الرسمية.',
      219,
      null,
      [u('photo-1596462502278-27bfdc403348'), u('photo-1607344645866-009c320b63e0')],
      cat.gifts,
      10
    );

    P(
      'ديوان الشعر المخطوط',
      'manuscript-poetry-book',
      'طبعة فاخرة من الديوان بتجليد جلدي يدوي وصفحات مقوّاة، إهداء يليق بمحبّي الأدب.',
      'تجليد جلدي، ورق مصقول، إهداء محفور اختياري، إصدار محدود.',
      179,
      229,
      [u('photo-1513201099705-a9746e1e201f'), u('photo-1495446815901-a7297e633e8d')],
      cat.books,
      15,
      true
    );

    P(
      'رواية بطبعة فاخرة',
      'classic-novel-fancy',
      'إصدار مميز من الرواية الكلاسيكية بغلاف فني وتصميم داخلي جميل، قطعة تستحق الاقتناء.',
      'غلاف صلب، تصميم داخلي مزخرف، علامة كتاب حريرية.',
      149,
      null,
      [u('photo-1544947950-fa07a98d237f'), u('photo-1545239351-ef35f43d514b')],
      cat.books,
      18
    );

    P(
      'كتاب التصميم والإبداع',
      'design-creativity-book',
      'مصدر إلهام للمصممين والمبدعين، مليء بالأفكار والرؤى الفنية مع صور ملهمة.',
      'ورق فاخر، صور ملونة، محتوى ملهم.',
      189,
      null,
      [u('photo-1583394838336-acd977736f90'), u('photo-1471107340929-a87cd0f5b5f3')],
      cat.books,
      7
    );

    P(
      'مكتبة المنزل المختارة',
      'home-library-selection',
      'مختارات أدبية راقية من عدة مجالات، متوّجة بتغليف هدية موحّد، هدية متكاملة لعشاق القراءة.',
      'مجموعة مختارة بعناية، تغليف هدية، إمكانية إهداء مخصص.',
      349,
      399,
      [u('photo-1507842217343-583bb7270b66'), u('photo-1513201099705-a9746e1e201f')],
      cat.books,
      5,
      true
    );

    P(
      'مذكرة جلدية مخصصة',
      'custom-leather-notebook',
      'مذكرة بتغليف جلدي فاخر، محفور عليها الاسم أو نص من اختيارك، برفقة قلم متطابق.',
      'جلد طبيعي، نقش مخصص، ورق فاخر، قلم متطابق.',
      139,
      null,
      [u('photo-1526243741027-444d633d7365'), u('photo-1607462109225-6b64ae2dd3cb')],
      cat.stationery,
      14,
      true
    );

    P(
      'دفتر الملاحظات الحرفي',
      'artisan-sketchbook',
      'دفتر حرفي الصنع بإتقان، بوّرق خام مثالي للرسم والكتابة، هدية مثالية للفنانين.',
      'ورق 120غ، تجليد حرفي، غلاف مميز.',
      99,
      119,
      [u('photo-1600093463592-8e36ae95ef56'), u('photo-1526243741027-444d633d7365')],
      cat.stationery,
      25
    );

    P(
      'قلم حبر محفور',
      'engraved-fountain-pen',
      'قلم حبر فاخر بنقش مخصص لاسم الهدية، يأتي في علبة خشبية أنيقة مع حبر أزرق.',
      'سن ذهبي مطلي، نقش مخصص، علبة خشبية، حبر احتياطي.',
      199,
      249,
      [u('photo-1503602642458-232111445657'), u('photo-1523275335684-37898b6baf30')],
      cat.stationery,
      9
    );

    P(
      'نبتة الزينة المزخرفة',
      'decorative-plant-pot',
      'نبتة زينة حيّة في أصيص مزخرف بلمسة فنية، تضفي حياة على أي ركن في المنزل أو المكتب.',
      'أصيص مزخرف، تعليمات عناية، ديكور متكامل.',
      159,
      null,
      [u('photo-1522770179533-24471fcdba45'), u('photo-1499728603263-13726abce5fd')],
      cat.decor,
      11
    );

    P(
      'إطار الذكريات المخصص',
      'custom-memory-frame',
      'إطار خشبي أنيق قابل لتخصيص النقش، يليق بالصور واللحظات التي تستحق الحفظ.',
      'خشب طبيعي، نقش مخصص، زجاج واقي.',
      119,
      null,
      [u('photo-1563013544-824ae1b704d3'), u('photo-1516410529446-2c777cb7366d')],
      cat.decor,
      16,
      true
    );

    P(
      'حقيبة الهدية الأنيقة',
      'elegant-gift-bag',
      'حقيبة هدية كبيرة مصنوعة من ورق فاخر بتصميم مميز، جاهزة لتستقبل هديتك الخاصة.',
      'ورق فاخر، مقابض ساتان، طباعة أنيقة.',
      59,
      null,
      [u('photo-1513885535751-8b9238bd345a'), u('photo-1549465220-1a8b9238cd48')],
      cat.gifts,
      30
    );

    const insPortfolio = db.prepare(
      `INSERT INTO portfolio_items (title, description, category, images) VALUES (?,?,?,?)`
    );
    const portfolio: Array<[string, string, string, string[]]> = [
      [
        'توزيعات حفل الزفاف',
        'تصميم وتغليف توزيعات راقية لحفل زفاف ضم ٣٠٠ ضيف، بلمسة ذهبية أنيقة.',
        'مناسبات',
        [u('photo-1549465220-1a8b9238cd48'), u('photo-1511795409834-ef04bbd61622')],
      ],
      [
        'باقة تخرج مميزة',
        'باقة هدايا مخصصة لتخرج جامعي بألوان التخرج مع بطاقة تهنئة محفورة.',
        'تخرج',
        [u('photo-1523292562811-8fa7962a78c8'), u('photo-1531346878377-a5be20888e57')],
      ],
      [
        'سلة المولود الجديد',
        'سلة هدايا كاملة لاستقبال المولود: ملابس، ألعاب، وحلوى بلمسات وردية ناعمة.',
        'مواليد',
        [u('photo-1516466723877-e4ec1d736c8a'), u('photo-1529156069898-49953e39b3ac')],
      ],
      [
        'صندوق مفاجآت عيد الميلاد',
        'صندوق مفاجآت متعدد الطبقات لعيد ميلاد، كل طبقة تحمل هدية مفاجئة.',
        'أعياد ميلاد',
        [u('photo-1516410529446-2c777cb7366d'), u('photo-1519682337058-a94d519337bc')],
      ],
      [
        'هوية متجر هدايا',
        'تصميم هوية بصرية كاملة لمتجر هدايا: شعار، ألوان، وأغلفة.',
        'تصاميم',
        [u('photo-1531058020387-3be344556be6'), u('photo-1563013544-824ae1b704d3')],
      ],
      [
        'تغليف فاخر لهدايا الشركات',
        'مشروع تغليف هدايا لشركة كبرى في موسم الأعياد، أكثر من 500 هدية.',
        'شركات',
        [u('photo-1524578271613-d550eacf6090'), u('photo-1607344645866-009c320b63e0')],
      ],
      [
        'إصدار خاص لرواية',
        'تصميم غلاف وإخراج فني لرواية بإصدار خاص بتجليد جلدي.',
        'كتب',
        [u('photo-1513201099705-a9746e1e201f'), u('photo-1544947950-fa07a98d237f')],
      ],
      [
        'حفل خطوبة بلمسة ذهبية',
        'تنسيق هدايا وتوزيعات حفل خطوبة بطابع ذهبي كلاسيكي راقٍ.',
        'مناسبات',
        [u('photo-1511795409834-ef04bbd61622'), u('photo-1531058020387-3be344556be6')],
      ],
    ];
    portfolio.forEach(([title, description, category, images]) =>
      insPortfolio.run(title, description, category, JSON.stringify(images))
    );

    const insOrder = db.prepare(
      `INSERT INTO orders (order_number, customer_name, customer_phone, customer_email, address, notes, items_total, shipping_fee, total, status, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`
    );
    const insOrderItem = db.prepare(
      `INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES (?,?,?,?,?)`
    );

    const makeOrder = (
      customerName: string,
      phone: string,
      address: string,
      items: Array<{ id: number; name: string; price: number; qty: number }>,
      status: string,
      daysAgoNum: number,
      hour = 0
    ) => {
      const itemsTotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const shipping = itemsTotal > 300 ? 0 : 25;
      const number = 'ORD-' + nanoid(8).toUpperCase();
      const res = insOrder.run(
        number,
        customerName,
        phone,
        null,
        address,
        null,
        itemsTotal,
        shipping,
        itemsTotal + shipping,
        status,
        daysAgo(daysAgoNum, hour)
      );
      items.forEach((i) =>
        insOrderItem.run(res.lastInsertRowid, i.id, i.name, i.price, i.qty)
      );
    };

    makeOrder('سارة أحمد', '+966501234001', 'الرياض، حي الياسمين', [
      { id: 1, name: 'صندوق الهدايا الفاخر', price: 249, qty: 2 },
    ], 'delivered', 24, 10);
    makeOrder('محمد العتيبي', '+966501234002', 'جدة، حي الروضة', [
      { id: 7, name: 'رواية بطبعة فاخرة', price: 149, qty: 1 },
      { id: 10, name: 'مذكرة جلدية مخصصة', price: 139, qty: 1 },
    ], 'delivered', 20, 14);
    makeOrder('نورة القحطاني', '+966501234003', 'الدمام، حي الشاطئ', [
      { id: 4, name: 'سلة هدايا الذوّاقة', price: 299, qty: 1 },
    ], 'ready', 12, 9);
    makeOrder('عبدالله السالم', '+966501234004', 'الرياض، حي النرجس', [
      { id: 13, name: 'نبتة الزينة المزخرفة', price: 159, qty: 2 },
      { id: 14, name: 'إطار الذكريات المخصص', price: 119, qty: 1 },
    ], 'preparing', 5, 16);
    makeOrder('ريم الشمري', '+966501234005', 'القصيم، بريدة', [
      { id: 2, name: 'باقة ورد مخصصة', price: 189, qty: 1 },
    ], 'confirmed', 2, 11);
    makeOrder('خالد المطيري', '+966501234006', 'الرياض، حي العليا', [
      { id: 5, name: 'طقم هدايا عناية فاخر', price: 219, qty: 1 },
      { id: 3, name: 'علبة الشموع العطرية', price: 129, qty: 1 },
    ], 'pending', 1, 13);
    makeOrder('لينا حسن', '+966501234007', 'جدة، حي الشاطئ', [
      { id: 8, name: 'كتاب التصميم والإبداع', price: 189, qty: 1 },
    ], 'cancelled', 8, 12);
    makeOrder('فهد الدوسري', '+966501234008', 'الدمام، حي الفيصلية', [
      { id: 9, name: 'مكتبة المنزل المختارة', price: 349, qty: 1 },
      { id: 15, name: 'حقيبة الهدية الأنيقة', price: 59, qty: 2 },
    ], 'delivered', 30, 10);

    const insReq = db.prepare(
      `INSERT INTO custom_requests (request_number, user_id, customer_name, phone, email, occasion, gift_type, budget, quantity, deadline, idea, colors, inscription_text, recipient_name, notes, status, internal_note, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    );
    const makeRequest = (
      name: string,
      phone: string,
      occasion: string,
      giftType: string,
      budget: number,
      idea: string,
      colors: string,
      inscription: string,
      recipient: string,
      status: string,
      daysAgoNum: number
    ) =>
      insReq.run(
        'REQ-' + nanoid(8).toUpperCase(),
        null,
        name,
        phone,
        null,
        occasion,
        giftType,
        budget,
        1,
        daysAgo(daysAgoNum + 3),
        idea,
        colors,
        inscription,
        recipient,
        'يفضّل التواصل في الفترة المسائية.',
        status,
        status === 'reviewing' ? 'نراجع التفاصيل مع العميل.' : null,
        daysAgo(daysAgoNum)
      );

    makeRequest('أمل عبدالرحمن', '+966511111001', 'زفاف', 'توزيعات هدايا', 1500,
      'أرغب في توزيعات زفاف بلمسة ذهبية فاخرة لـ 200 ضيف، تحمل أسماء العروسين.',
      'ذهبي + أبيض + بيج', 'أحمد ومها', 'ضيوف الحفل', 'new', 0);
    makeRequest('يوسف الحربي', '+966511111002', 'تخرج', 'صندوق مفاجآت', 800,
      'صندوق مفاجآت لتخرج ابني، يرغب في ألوان أزرق داكن مع لمسة فضية.',
      'أزرق داكن + فضي', 'فخورون بك يا سلمان', 'سلمان', 'reviewing', 1);
    makeRequest('هدى إبراهيم', '+966511111003', 'مولود', 'سلة هدايا', 600,
      'سلة هدايا لمولودة، ألوان ناعمة وردية، مع منشفة مطرزة باسمها.',
      'وردي + أبيض', 'لين', 'لين', 'designing', 3);
    makeRequest('بدر العازمي', '+966511111004', 'مناسبة شركة', 'هدايا موظفين', 5000,
      'هدايا موظفين بمناسبة انتهاء السنة، نرغب في قلم محفور مع شعار الشركة في علبة أنيقة.',
      'أسود + ذهبي', 'شعار الشركة', 'الموظفون', 'ready', 6);
    makeRequest('شهد العنزي', '+966511111005', 'عيد ميلاد', 'صندوق هدايا مخصص', 700,
      'صندوق هدايا مخصص لصديقتي، يحوي أشياء تذكرها بأجمل ذكرياتنا، مع رسالة خاصة.',
      'بنفسجي + وردي', 'لأجمل صديقة', 'صديقتي', 'accepted', 9);
    makeRequest('ماجد السبيعي', '+966511111006', 'خطوبة', 'توزيعات + ديكور', 2500,
      'تنسيق هدايا حفل خطوبة بطابع كلاسيكي مع بطاقات مخصصة بأسماء العروسين.',
      'كحلي + ذهبي', 'نورهان وخالد', 'الضيوف', 'completed', 15);
    makeRequest('غادة الزهراني', '+966511111007', 'هدية وداع', 'مذكرة مخصصة', 350,
      'مذكرة جلدية بنقش اسم الزميلة ورسالة وداع محفورة في الصفحة الأولى.',
      'بني + ذهبي', 'بالتوفيق في مشوارك', 'ريم', 'info_needed', 4);
    makeRequest('سلطان الرشيد', '+966511111008', 'زواج', 'ديكور + هدايا', 3000,
      'تصميم وتغليف هدايا كامل لحفل زواج بألوان الخوخي والأخضر الزيتي.',
      'خوخي + أخضر زيتي', 'أسماء الضيوف', 'الضيوف', 'rejected', 18);

    const insNotif = db.prepare(
      `INSERT INTO notifications (title, message, type, link, created_at) VALUES (?,?,?,?,?)`
    );
    insNotif.run('طلب تصميم جديد', 'وصل طلب مخصص جديد من أمل عبدالرحمن.', 'custom_request', '/admin/requests', daysAgo(0));
    insNotif.run('طلب يحتاج مراجعة', 'الطلب REQ يوسف الحربي بانتظار المراجعة.', 'review', '/admin/requests', daysAgo(1));
    insNotif.run('طلب جديد', 'وصل طلب جديد من خالد المطيري.', 'order', '/admin/orders', daysAgo(1, 2));

    const insSetting = db.prepare(`INSERT INTO settings (key, value) VALUES (?,?)`);
    const settings: Record<string, string> = {
      store_name: 'أتيليه الهدية',
      store_tagline: 'هديتك تبدأ من فكرة… ونحن نحوّلها إلى شيء يُحتفَظ به.',
      store_description:
        'أتيليه متخصص في الهدايا والكتب والتصاميم المخصصة. نصمّم ونغلف ونصنع لحظات تُحفَظ وتُحكى.',
      phone: '+966 55 000 0000',
      whatsapp: '966550000000',
      email: 'hello@giftatelier.sa',
      address: 'الرياض، حي العليا، طريق الملك فهد',
      hours: 'السبت – الخميس: 10 صباحاً – 10 مساءً',
      instagram: 'https://instagram.com',
      twitter: 'https://x.com',
      facebook: 'https://facebook.com',
      tiktok: 'https://tiktok.com',
      announcement: 'توصيل مجاني للطلبات فوق 300 ريال — صمّم هديتك الآن',
    };
    Object.entries(settings).forEach(([k, v]) => insSetting.run(k, v));
  });

  tx();
  console.log('تم إنشاء بيانات تجريبية كاملة بنجاح.');
  console.log(`مشرف: ${env.ADMIN_EMAIL} / ${env.ADMIN_PASSWORD}`);
  console.log('عميل: customer@example.com / customer123');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
