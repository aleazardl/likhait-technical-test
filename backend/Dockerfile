# syntax = docker/dockerfile:1

ARG RUBY_VERSION=3.3.7
FROM ruby:$RUBY_VERSION-slim

WORKDIR /rails

RUN apt-get update -qq && \
    apt-get install --no-install-recommends -y \
    build-essential \
    ca-certificates \
    default-mysql-client \
    default-libmysqlclient-dev \
    git \
    curl \
    libyaml-dev && \
    rm -rf /var/lib/apt/lists /var/cache/apt/archives

COPY Gemfile ./

RUN bundle install --jobs 4 --retry 3

COPY . .

RUN bundle exec bootsnap precompile --gemfile app/ lib/

# Fix Windows line endings on ALL bin files
RUN find /rails/bin -type f | xargs sed -i 's/\r//' && \
    chmod +x /rails/bin/*

ENTRYPOINT ["/rails/bin/docker-entrypoint"]

EXPOSE 3000
CMD ["rails", "server", "-b", "0.0.0.0"]