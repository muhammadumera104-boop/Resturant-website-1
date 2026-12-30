-- New default colours. Skipped if the owner has picked their own.
UPDATE "RestaurantSettings"
SET "primaryColor" = '#241510', "secondaryColor" = '#0E2326', "accentColor" = '#E8A33D', "coldAccentColor" = '#BFE3DC'
WHERE "primaryColor" = '#C4125A' AND "secondaryColor" = '#00655F' AND "accentColor" = '#FFB400' AND "coldAccentColor" = '#B8F2DC';
