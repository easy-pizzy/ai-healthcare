# 블로그 저장소

1. 새 프로젝트에서 migrations/20261216000100_blog.sql을 한 번 적용합니다.
2. Supabase Authentication에서 관리자 이메일 계정을 만들고 이메일과 사용자 UUID를 확인합니다. SQL Editor에서 아래 UUID를 해당 계정 값으로 바꿔 실행합니다.

```sql
insert into public.blog_admins (user_id) values ('관리자 UUID');
```

3. 프로젝트 루트의 .env.local에 .env.example과 같은 이름으로 프로젝트 URL과 sb_publishable_로 시작하는 공개 키를 지정하고 Vite를 재시작합니다. 서버용 키는 사용하지 않습니다. GitHub Pages 배포 시 같은 두 값을 저장소의 Actions Variables에 등록한 후 빌드합니다.
4. /admin/login에서 이메일로 로그인합니다. 기존 글이 있는 브라우저에서 같은 주소와 포트로 /admin/blog를 열고 ‘기존 글 가져오기’를 누르면 예시를 포함한 글이 임시저장으로 복사됩니다. 같은 ID는 건너뜁니다. 내용을 확인하고 공개할 글만 게시하세요.

두 변수가 모두 비어 있으면 기존 브라우저 데모 모드가 동작합니다. 데모 모드에는 실제 개인정보를 입력하지 마세요. 공지, 문의, 건강 정보는 이 DB로 전송하지 않습니다. 썸네일은 글과 함께 데이터 URL로 저장합니다.
