-- New restaurant name. Each value is skipped if the owner has already written their own.
UPDATE "RestaurantSettings" SET "name" = 'Dhoop Chaon' WHERE "name" = 'Thanda Garam';
UPDATE "RestaurantSettings" SET "nameUrdu" = 'دھوپ چھاؤں' WHERE "nameUrdu" = 'ٹھنڈا گرم';
UPDATE "RestaurantSettings" SET "tagline" = 'Garam bhi, thanda bhi.' WHERE "tagline" = 'Thanda lenge ya garam?';
UPDATE "RestaurantSettings" SET "about" = 'Dhoop is the sun, chaon is the shade, and Lahore needs both. So the kitchen has two counters. One is all flame: karahi, tikka, naan and chai. The other is all ice: lassi, kulfi, shakes and falooda. Order from either, or mix them on one thali.' WHERE "about" = 'Every Lahori host asks the same question before you sit down: thanda lenge ya garam? We built a kitchen around it. One counter is all flame: karahi, tikka, naan and chai. The other is all ice: lassi, kulfi, shakes and falooda.';
UPDATE "RestaurantSettings" SET "email" = 'hello@dhoopchaon.example' WHERE "email" = 'hello@thandagaram.example';
