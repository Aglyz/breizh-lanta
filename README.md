# breizh-lanta

# Build & Run Env
*all from project root*
>build
```bash
docker compose build
```

>run
```bash
docker compose up -d
```

>stop
```bash
docker compose down
```

# Access database
>db
```bash
docker compose exec db mysql -u <appuser> -p <monprojet>
```

>exec script
```bash
docker compose exec -T db sh -c "mysql -u\"<appuser>\" -p\"<usermp>\" \"<monprojet>\"" < script.sql
```

# Debug Env
>show
```bash
docker compose ps
```

>logs
```bash
docker compose logs backend
```

# Routes
```http
http://localhost:8080
```
```http
http://localhost:8080/api/health
```

## Administration

Set a random, private `ADMIN_SIGNUP_CODE` in the root `.env` before running
`docker compose up -d --build`. Leave it blank to disable new registrations.
Use `http://localhost:8080/admin/register` to create an account, then sign in
at `/admin/login`. Sessions expire after seven days or when you sign out.
Set `COOKIE_SECURE=true` when serving the app over HTTPS.
