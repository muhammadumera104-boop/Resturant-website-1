-- New restaurant name. Each value is skipped if the owner has already written their own.
UPDATE "RestaurantSettings" SET "name" = 'Zarf' WHERE "name" = 'Dhoop Chaon';
UPDATE "RestaurantSettings" SET "nameUrdu" = 'ظرف' WHERE "nameUrdu" = 'دھوپ چھاؤں';
UPDATE "RestaurantSettings" SET "tagline" = 'Har zaiqa, apne zarf mein.' WHERE "tagline" = 'Garam bhi, thanda bhi.';
UPDATE "RestaurantSettings" SET "about" = 'A zarf is the brass holder that lets you carry a cup too hot to touch. We cook with the same idea: karahi stays in its karahi, chai comes in clay, kulfi comes on its stick. One kitchen works over flame and the other over ice, and you can order from both on one thali.' WHERE "about" = 'Dhoop is the sun, chaon is the shade, and Lahore needs both. So the kitchen has two counters. One is all flame: karahi, tikka, naan and chai. The other is all ice: lassi, kulfi, shakes and falooda. Order from either, or mix them on one thali.';
UPDATE "RestaurantSettings" SET "email" = 'hello@zarf.example' WHERE "email" = 'hello@dhoopchaon.example';
