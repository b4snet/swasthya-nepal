FROM composer:2 AS composer

FROM php:8.3-apache

RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev libicu-dev libzip-dev libonig-dev postgresql-client unzip \
    && docker-php-ext-install -j"$(nproc)" pdo_pgsql pgsql bcmath intl zip mbstring opcache \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer /usr/bin/composer /usr/local/bin/composer
WORKDIR /var/www/html
COPY backend/ ./

RUN sed -ri 's!DocumentRoot /var/www/html!DocumentRoot /var/www/html/public!g' /etc/apache2/sites-available/*.conf \
    && printf '<Directory /var/www/html/public>\n AllowOverride All\n Require all granted\n</Directory>\n' > /etc/apache2/conf-available/swasthya.conf \
    && a2enconf swasthya \
    && composer install --no-dev --optimize-autoloader --no-interaction --prefer-dist \
    && mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && install -m 755 docker/entrypoint.sh /usr/local/bin/docker-entrypoint

ENV PORT=8080 LOG_CHANNEL=stderr
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/docker-entrypoint"]
