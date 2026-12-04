# Segurança

## Escopo atual

Aplicação estática de demonstração. Não há autenticação operacional, backend transacional, pagamentos ou armazenamento de dados de clientes.

## Controles implementados

- Imagem NGINX sem privilégios, fixada por digest.
- Contêiner com filesystem somente leitura, diretório temporário limitado e `no-new-privileges`.
- Remoção de capabilities e limites de CPU, memória e processos.
- Porta vinculada a `127.0.0.1` para uso local.
- CSP restrita a recursos locais; envio de formulários e incorporação em frames bloqueados.
- Cabeçalhos `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` e `Permissions-Policy`.
- Sem cookies, analytics ou persistência da sacola.
- Valores textuais do catálogo escapados na renderização; ofertas e quantidades verificadas na simulação.

Validações no navegador não substituem validação e autorização no servidor. A sacola de demonstração não é fonte de verdade para uma venda.

## Antes da operação comercial

Implementar autenticação, autorização, validação de preços e estoque no servidor, pagamentos, HTTPS, gestão de segredos, proteção contra abuso, backups e observabilidade. Definir finalidade e retenção dos dados, política de privacidade e fluxo de exclusão. Revisar dependências e imagem base durante a manutenção.

Credenciais não devem entrar no código ou nas imagens Docker. O `.gitignore` ajuda a evitar inclusões acidentais, mas não substitui a revisão dos commits.

## Relatar um problema

Encaminhe ao responsável pelo repositório a descrição, o impacto e os passos mínimos para reprodução. Não publique credenciais ou dados pessoais em issues. Se disponível, prefira o relato privado na seção **Security** do GitHub.
