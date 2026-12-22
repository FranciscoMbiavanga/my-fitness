# MY FITNESS — instruções para o Claude

- A app está em `my-fitness/` (HTML, CSS e JavaScript puro, sem build). Toda a interface em português de Portugal.
- Repositório: https://github.com/FranciscoMbiavanga/my-fitness (público, ramo `main`).

## Guardar no GitHub automaticamente

O utilizador pediu que todas as alterações fiquem guardadas no GitHub automaticamente. Depois de cada alteração à app concluída e testada, sem perguntar:

1. `git add -A`
2. `git commit -m "<descrição curta em português>"`
3. `git push`

Notas:
- O Git e o GitHub CLI estão instalados; se não estiverem no PATH da shell, usar `C:\Program Files\Git\cmd\git.exe` e `C:\Program Files\GitHub CLI\gh.exe`.
- Os commits usam o e-mail noreply do GitHub (já configurado no repositório); nunca usar o e-mail pessoal do utilizador.
- Ao alterar ficheiros servidos pela app, incrementar `CACHE` em `my-fitness/sw.js` (ex.: `myfitness-v3` → `v4`) e manter a lista `ASSETS` atualizada.
- Se o `push` falhar por autenticação, pedir ao utilizador para correr `gh auth login --web` (o início de sessão é dele).
