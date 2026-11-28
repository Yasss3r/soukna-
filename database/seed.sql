-- ==============================================================================
-- DATABASE SEED DATA: Soukna E-Commerce Store (Tunisia)
-- ==============================================================================

-- 1. Default Admin (Password: admin123)
INSERT INTO admins (id, name, email, password_hash) VALUES
(1, 'Store Manager', 'admin@store.local', '$2y$10$JBVA6mZ.ByKZW4HKLhim6O/m3e6PNJV77ROcU2yhKJHzo7fp9jAOa');

-- 2. Initial Settings
INSERT INTO settings (`key`, `value`) VALUES
('store_name', 'Soukna'),
('store_tagline', 'Shop Smart • Live Better | تسوق بذكاء وعش أفضل'),
('store_email', 'contact@soukna.tn'),
('store_phone', '+216 71 000 000'),
('store_address', 'تونس العاصمة، كامل ولايات الجمهورية التونسية'),
('currency', 'د.ت'),
('currency_code', 'TND'),
('delivery_fee', '7.00'),
('free_delivery_threshold', '150.00'),
('hero_title', 'تسوق بذكاء وعش أفضل مع سوقنا'),
('hero_subtitle', 'التوصيل سريع لكامل ولايات تونس و الدفع عند الاستلام. منتجات مميزة، أزياء، إلكترونيات وإكسسوارات بأسعار مناسبة.'),
('hero_image', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80'),
('social_instagram', 'https://instagram.com/soukna.tn'),
('social_twitter', 'https://twitter.com/soukna'),
('social_facebook', 'https://facebook.com/soukna.tn');

-- 3. Categories
INSERT INTO categories (id, name, slug, description, image_url, is_active) VALUES
(1, 'ملابس وأزياء (Vêtements)', 'apparel', 'تشكيلة ملابس عصرية من الكتان والقطن الطبيعي لجميع المناسبات.', 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80', 1),
(2, 'حقائب ومصنوعات جلدية (Sacs)', 'leather-bags', 'حقائب يد، محافظ رجالية وحقائب ظهر من الجلد الفاخر المقاوم.', 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80', 1),
(3, 'أحذية عصرية (Chaussures)', 'footwear', 'أحذية رياضية خفيفة وأحذية كلاسيكية بتصاميم مريحة لراحة القدمين.', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', 1),
(4, 'ديكور وعطور منزلية (Maison)', 'home-decor', 'شموع طبيعية معطرة وموزعات زيوت عطرية تنشر الهدوء في منزلك.', 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80', 1),
(5, 'إلكترونيات وإكسسوارات (Accessoires)', 'gadgets', 'ساعات ذكية، سماعات بلوتوث وإكسسوارات يومية متطورة.', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', 1);

-- 4. Products (12 Test Products with realistic Tunisian prices & stock)
INSERT INTO products (id, category_id, name, slug, description, price, old_price, stock_quantity, is_featured, is_active, main_image) VALUES
(1, 1, 'قميص كتان بيج كاجوال (Chemise en Lin)', 'chemise-lin-beige', 'قميص رجالي من الكتان الطبيعي الفاخر، مريح ومناسب لجميع المناسبات اليومية. قماش خفيف يسمح بالتهوية وأزرار متينة وأنيقة.', 69.00, 89.00, 25, 1, 1, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80'),
(2, 5, 'ساعة يد ذكية مقاومة للماء (Montre Connectée Pro)', 'smartwatch-pro-waterproof', 'ساعة ذكية بشاشة لمس عالية الدقة، تدعم استقبال الإشعارات والمكالمات ومراقبة نبضات القلب والأنشطة الرياضية مع بطارية تدوم حتى 7 أيام.', 89.00, 120.00, 30, 1, 1, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80'),
(3, 5, 'سماعات لاسلكية بلوتوث عازلة للضوضاء (Écouteurs Sans Fil Pro)', 'ecouteurs-sans-fil-pro', 'صوت نقي وجهير قوي مع ميزة عزل الضوضاء الخارجية، علبة شحن سريعة مدمجة ببطارية تدوم 24 ساعة، ومقاومة لرذاذ الماء والتعرق.', 59.00, 79.00, 40, 1, 1, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1000&q=80'),
(4, 2, 'حقيبة يد جلد طبيعي فاخرة (Sac à Main en Cuir)', 'sac-main-cuir-tote', 'حقيبة أنيقة مصنوعة يدوياً من الجلد الطبيعي الأصلي 100%، مساحة داخلية واسعة وجيوب منظمة مع حزام كتف مريح قابل للتعديل.', 119.00, 159.00, 15, 1, 1, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80'),
(5, 2, 'محفظة جيب جلدية أنيقة RFID (Portefeuille Cuir)', 'portefeuille-cuir-rfid', 'محفظة رفيعة وعصرية تتسع لـ 8 بطاقات والنقود الورقية، مزودة بحماية تقنية RFID لحماية بيانات بطاقاتك البنكية من السرقة اللاسلكية.', 35.00, 49.00, 50, 1, 1, 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1000&q=80'),
(6, 3, 'حذاء رياضي مريح للمشي اليومي (Baskets Confort Urban)', 'baskets-confort-urban', 'نعل خفيف ومرن يوفر امتصاصاً فائقاً للصدمات أثناء المشي أو ممارسة الرياضة، قماش شبكي يسمح بتهوية القدم طوال اليوم.', 95.00, 130.00, 20, 1, 1, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80'),
(7, 3, 'حذاء كلاسيكي جلدي أسود (Derby Cuir Élégant)', 'derby-cuir-elegant', 'حذاء رسمي للمناسبات والعمل مصنوع من جلد البقر الطبيعي الأصلي بنعل داخلي طبي ومريح يمنع التعب طوال ساعات العمل.', 149.00, 189.00, 12, 1, 1, 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=1000&q=80'),
(8, 5, 'نظارات شمسية مستقطبة عصرية (Lunettes Polarisées)', 'lunettes-soleil-polarisees', 'حماية كاملة من الأشعة فوق البنفسجية UV400 مع عدسات مستقطبة تمنع التوهج وانعكاسات الضوء، إطار معدني خفيف الوزن وقوي.', 45.00, 65.00, 35, 1, 1, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1000&q=80'),
(9, 4, 'شمعة معطرة بالعود والعنبر الطبيعي (Bougie Parfumée)', 'bougie-parfumee-oud-ambre', 'شمع نباتي 100% مستخلص من الصويا والزيوت العطرية النقية، تدوم حتى 50 ساعة من الاحتراق الهادئ وتضفي رائحة دافئة على المنزل.', 29.00, 39.00, 40, 1, 1, 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1000&q=80'),
(10, 4, 'جهاز ترطيب الجو والموزع العطري الذكي (Diffuseur)', 'diffuseur-huiles-essentielles', 'موزع روائح بالموجات فوق الصوتية مع إضاءة ليلية هادئة بـ 7 ألوان قابلة للتغيير، يرطب هواء الغرفة ويعمل بهدوء تام دون أي إزعاج.', 55.00, 75.00, 22, 0, 1, 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=1000&q=80'),
(11, 1, 'سروال كتان كاجوال مريح (Pantalon en Lin)', 'pantalon-lin-casual', 'قصة مستقيمة ومريحة من الكتان الأوروبي النقي مع حزام خصر مرن وجيوب عملية مناسبة للتنزه اليومي والعمل الصيفي.', 75.00, 95.00, 18, 0, 1, 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80'),
(12, 2, 'حقيبة ظهر عصرية للعمل واللابتوب (Sac à Dos Urban)', 'sac-dos-ordinateur-urban', 'حقيبة ظهر مقاومة للماء مع قسم مبطن خاص بحواسيب 15.6 بوصة ومخرج شحن USB مدمج وجيب خلفي سري لحفظ الأغراض الثمينة.', 85.00, 110.00, 25, 1, 1, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80');

-- 5. Product Images Gallery
INSERT INTO product_images (product_id, image_url, sort_order) VALUES
(1, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80', 1),
(1, 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80', 2),
(2, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80', 1),
(3, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1000&q=80', 1),
(4, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80', 1),
(4, 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=80', 2),
(5, 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1000&q=80', 1),
(6, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80', 1),
(7, 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=1000&q=80', 1),
(8, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1000&q=80', 1),
(9, 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1000&q=80', 1),
(10, 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=1000&q=80', 1),
(11, 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80', 1),
(12, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80', 1);

-- 6. Sample Initial Orders
INSERT INTO orders (id, order_reference, customer_name, customer_phone, customer_email, delivery_address, city, delivery_method, notes, subtotal, delivery_fee, total_amount, status, admin_notes, created_at) VALUES
(1, 'ORD-2026-8812', 'أحمد الطرابلسي (Ahmed Trabelsi)', '+216 55 123 456', 'ahmed.t@example.com', 'حي النصر 2، شارع الهادي نويرة', 'أريانة (Ariana)', 'home_delivery', 'الاتصال قبل المجيء بساعة', 148.00, 7.00, 155.00, 'delivered', 'تم الاتصال بالحريف والتوصيل بنجاح واستلام المبلغ نقداً.', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(2, 'ORD-2026-9214', 'مريم بن سالم (Mariem Ben Salem)', '+216 22 987 654', 'mariem.b@example.com', 'شارع الحبيب بورقيبة، عمارة الأمل شقة 3', 'سوسة (Sousse)', 'home_delivery', 'الرجاء الاتصال بعد الساعة الواحدة ظهراً', 89.00, 7.00, 96.00, 'confirmed', 'تم تأكيد الطلب هاتفياً وإرساله مع شركة التوصيل.', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 'ORD-2026-9481', 'ياسين الجلاصي (Yassine Jlassi)', '+216 98 456 789', 'yassine.j@example.com', 'الاستلام مباشرة من المحل', 'تونس (Tunis)', 'store_pickup', 'سأحضر بعد الساعة الخامسة مساءً', 119.00, 0.00, 119.00, 'pending', NULL, NOW());

-- 7. Sample Initial Order Items
INSERT INTO order_items (order_id, product_id, product_name, product_price, quantity, subtotal, product_image) VALUES
(1, 2, 'ساعة يد ذكية مقاومة للماء (Montre Connectée Pro)', 89.00, 1, 89.00, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80'),
(1, 3, 'سماعات لاسلكية بلوتوث عازلة للضوضاء (Écouteurs Sans Fil Pro)', 59.00, 1, 59.00, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1000&q=80'),
(2, 2, 'ساعة يد ذكية مقاومة للماء (Montre Connectée Pro)', 89.00, 1, 89.00, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80'),
(3, 4, 'حقيبة يد جلد طبيعي فاخرة (Sac à Main en Cuir)', 119.00, 1, 119.00, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80');
