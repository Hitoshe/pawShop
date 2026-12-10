ALTER TABLE products ADD COLUMN IF NOT EXISTS title_en VARCHAR(100);
ALTER TABLE products ADD COLUMN IF NOT EXISTS description_en VARCHAR(2000);

UPDATE products
SET title_en = 'Royal Canin Adult cat food',
    description_en = 'Complete dry food for adult cats. Chicken, rice and taurine. 2 kg.',
    rating = 5.00
WHERE title = 'Кошачий корм Royal Canin Adult';

UPDATE products
SET title_en = 'Whiskas wet food with beef',
    description_en = '85 g pouches, pack of 12. Tender meat in sauce for adult cats.',
    rating = 4.20
WHERE title = 'Влажный корм Whiskas с говядиной';

UPDATE products
SET title_en = 'Heated cat bed',
    description_en = 'Soft 50x40 cm bed. Removable cover, machine washable.',
    rating = 4.60
WHERE title = 'Лежанка для кошек с подогревом';

UPDATE products
SET title_en = 'Mouse toy on a string',
    description_en = 'Interactive cat toy. Natural fur and a small bell.',
    rating = 3.40
WHERE title = 'Игрушка «Мышка» на верёвке';

UPDATE products
SET title_en = 'Clumping cat litter',
    description_en = 'Clumping bentonite, 5 kg. Unscented and economical.',
    rating = 3.10
WHERE title = 'Наполнитель для кошачьего туалета';

UPDATE products
SET title_en = 'Sisal scratching post 60 cm',
    description_en = 'Jute rope and a stable base. For medium and large cats.',
    rating = 4.80
WHERE title = 'Когтеточка-столбик 60 см';

UPDATE products
SET title_en = 'Cat carrier 45x30x30',
    description_en = 'Plastic carrier with a metal door. Up to 7 kg.',
    rating = 2.60
WHERE title = 'Переноска для кошек 45x30x30';

UPDATE products
SET title_en = 'Cat shampoo 250 ml',
    description_en = 'Hypoallergenic, tearless formula with aloe vera.',
    rating = 1.80
WHERE title = 'Шампунь для кошек 250 мл';

UPDATE products
SET title_en = 'Pedigree dry food for adult dogs',
    description_en = 'Complete food with beef and vegetables. 3 kg.',
    rating = 4.40
WHERE title = 'Сухой корм Pedigree для взрослых собак';

UPDATE products
SET title_en = 'Rubber ball toy',
    description_en = 'Durable 7 cm ball for active play.',
    rating = 3.20
WHERE title = 'Игрушка «Мяч» резиновый';

UPDATE products
SET title_en = 'Retractable leash 5 m',
    description_en = 'Nylon leash with a brake. For dogs up to 30 kg.',
    rating = 4.10
WHERE title = 'Поводок-рулетка 5 м';

UPDATE products
SET title_en = 'Leather collar with studs',
    description_en = 'Genuine leather, 35–50 cm adjustment. For medium breeds.',
    rating = 2.40
WHERE title = 'Ошейник кожаный с заклёпками';

UPDATE products
SET title_en = 'Dog cave bed 60x50',
    description_en = 'Soft cave with a cushion. Removable cover. For small breeds.',
    rating = 5.00
WHERE title = 'Лежанка-домик для собак 60x50';

UPDATE products
SET title_en = 'Hill''s puppy food 1.5 kg',
    description_en = 'Specialized food for puppies up to 1 year, with DHA.',
    rating = 4.90
WHERE title = 'Корм для щенков Hills 1.5 кг';

UPDATE products
SET title_en = 'Dog bone treats',
    description_en = 'Chew bone made from sinew. 5 pieces per pack.',
    rating = 3.80
WHERE title = 'Лакомство «Костик» для собак';

UPDATE products
SET title_en = 'Dog grooming brush',
    description_en = 'Slicker brush with soft bristles. For long coats.',
    rating = 2.20
WHERE title = 'Щётка для вычёсывания собак';

UPDATE products
SET title_en = 'Vitakraft parrot food 1 kg',
    description_en = 'Grain mix for medium parrots. Millet, oats and seeds.',
    rating = 1.40
WHERE title = 'Корм для попугаев Vitakraft 1 кг';

UPDATE products
SET title_en = 'Parrot cage 40x40x60',
    description_en = 'Metal cage with wooden perches. Door on top.',
    rating = 3.60
WHERE title = 'Клетка для попугая 40x40x60';

UPDATE products
SET title_en = 'Bird mirror toy',
    description_en = 'Safe mirror with a bell. For small parrots.',
    rating = 2.80
WHERE title = 'Игрушка-зеркальце для птиц';

UPDATE products
SET title_en = 'Mineral block for birds',
    description_en = 'A source of calcium. Clips onto the cage.',
    rating = 1.10
WHERE title = 'Минеральный камень для птиц';

UPDATE products
SET title_en = 'Bird drinker 100 ml',
    description_en = 'Automatic drinker. Clear plastic.',
    rating = 2.00
WHERE title = 'Поилка для птиц 100 мл';

UPDATE products
SET title_en = '30 L aquarium with filter',
    description_en = 'Glass aquarium with LED light and a filter. For beginners.',
    rating = 5.00
WHERE title = 'Аквариум 30 литров с фильтром';

UPDATE products
SET title_en = 'TetraMin fish flakes',
    description_en = 'Flakes for all fish. 100 g.',
    rating = 4.30
WHERE title = 'Корм для аквариумных рыб TetraMin';

UPDATE products
SET title_en = 'Aquarium filter 200 L/h',
    description_en = 'Internal filter with aeration. For tanks up to 50 L.',
    rating = 3.00
WHERE title = 'Фильтр для аквариума 200 л/ч';

UPDATE products
SET title_en = 'Aquarium thermometer',
    description_en = 'Glass thermometer with a suction cup. 0–50 °C.',
    rating = 1.60
WHERE title = 'Термометр для аквариума';

UPDATE products
SET title_en = 'Aquarium gravel 2 kg',
    description_en = 'Natural pebbles, 3–5 mm. Does not change water hardness.',
    rating = 2.10
WHERE title = 'Грунт для аквариума 2 кг';

UPDATE products
SET title_en = 'Aquarium castle ornament',
    description_en = 'Ceramic decor, 15 cm. Safe for fish.',
    rating = 4.00
WHERE title = 'Декоративный замок для аквариума';

UPDATE products
SET title_en = 'Fish net',
    description_en = 'Soft mesh, 30 cm handle. For moving fish.',
    rating = 1.20
WHERE title = 'Сачок для аквариумных рыб';

UPDATE products
SET title_en = 'Hamster food 500 g',
    description_en = 'Grain mix with nuts. For all hamster breeds.',
    rating = 3.70
WHERE title = 'Корм для хомяков 500 г';

UPDATE products
SET title_en = 'Hamster wheel 16 cm',
    description_en = 'Quiet wheel with a safe surface.',
    rating = 4.50
WHERE title = 'Колесо для хомяка 16 см';

UPDATE products
SET title_en = 'Wooden rodent house',
    description_en = 'Wooden house 15x12x10 cm. For hamsters and mice.',
    rating = 2.90
WHERE title = 'Домик для грызунов деревянный';

UPDATE products
SET title_en = 'Rodent bedding 2 kg',
    description_en = 'Dust-free wood shavings. Highly absorbent.',
    rating = 1.00
WHERE title = 'Наполнитель для грызунов 2 кг';
