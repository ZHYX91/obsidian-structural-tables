# Structural Tables

[English](../../README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Tiếng Việt](README.vi.md) · [العربية](README.ar.md)

Adicione células mescladas, várias linhas de cabeçalho, cabeçalhos de linha e tabelas sem cabeçalho às tabelas Markdown. Apenas visualizar uma tabela não reescreve a nota.

Veja aqui como realizar as tarefas mais comuns e quais cuidados tomar. Os guias completos em [inglês](../../README.md) e [chinês simplificado](README.zh-CN.md) cobrem os casos especiais.

[Instalação](#st-installation) · [Como usar](#st-usage)

Exemplos e detalhes dos formatos · [English](../compatibility.md#table-exchange) · [简体中文](../compatibility.zh-CN.md#table-exchange)

## Crie sua primeira tabela

1. Coloque o cursor em uma linha vazia, sem selecionar texto. Na paleta de comandos, execute **Inserir tabela estrutural** para inserir uma tabela de exemplo.
2. Na visualização ao vivo, mova o cursor para fora da tabela ou mude para o modo de leitura para ver as células mescladas.
3. Na visualização ao vivo, clique em uma célula ou toque duas vezes em uma tela sensível ao toque. Digite um valor. Pressione Enter para salvar ou Escape para cancelar.

## Capturas de tela

### Tabela de três linhas no modo de leitura

Cabeçalhos agrupados e células mescladas aparecem sem bordas completas ao redor de cada célula.

![Tabela de três linhas com células mescladas no modo de leitura](../assets/structural-tables-reading-view-en.png)

### Edição na pré-visualização

Clique numa célula no computador ou toque duas vezes na tela sensível ao toque para editar o texto.

![Edição de uma célula na pré-visualização](../assets/structural-tables-live-preview-en.png)

### Configurações de aparência

![Configurações de aparência do Structural Tables](../assets/structural-tables-settings-en.png)

A imagem de aparência mostra os componentes reais de configurações e tabela em um navegador de teste; não é uma captura do Obsidian.

<!-- section: features -->
## Recursos

- Conversão entre tabelas Markdown e HTML com prévia e avisos de conteúdo ou estilos que podem se perder.

- Digite `<` para mesclar com a coluna anterior no código-fonte ou `^` para mesclar com a célula acima.
- Use `||` sem espaços na linha separadora para marcar as colunas que são cabeçalhos de linha.
- Veja a mesma estrutura de mesclagem no modo de leitura e na pré-visualização.
- Adicione, mova e exclua linhas e colunas, ou troque linhas e colunas da tabela inteira.
- Copie como HTML, GFM comum, TSV ou CSV. No computador, exporte a tabela como PNG.
- Cole tabelas HTML compatíveis de navegadores e planilhas.
- Converta uma tabela em Obsidian Base após revisar a prévia dos registros.
- Gravações que poderiam remover dados não selecionados são bloqueadas, exceto nas ações explícitas de limpar ou excluir.

<!-- section: requirements-and-compatibility -->
## Requisitos e compatibilidade

Requer Obsidian 1.12.7 ou mais recente. Compatível com desktop e Android. Para converter em Base, ative o plug-in principal Bases do Obsidian.

`<`, `^` e `||` são extensões de sintaxe, então outros editores Markdown podem exibir as mesclagens de forma diferente. Para usar o Advanced Tables, escolha “Editar código Markdown da tabela” e confira os dados depois de ordenar com outro plug-in.

### Sobre a compatibilidade das tabelas: uma explicação e um pedido de desculpas

<details>
<summary>Ler a nota do autor</summary>

*2026-10-31*

Assim como o [Number Suite](https://github.com/ZHYX91/obsidian-number-suite/blob/main/docs/i18n/README.pt-BR.md), o Structural Tables começou como uma ferramenta pequena para minhas necessidades específicas ao trabalhar com artigos científicos no Obsidian. Eu usava apenas uma parte das funções do LaTeX e achei viável substituí-las com algumas extensões de Markdown. No início, concentrei-me no meu próprio uso e não considerei suficientemente outros usuários nem a compatibilidade com outros editores Markdown.

A sintaxe original para tabelas sem cabeçalhos de coluna e com cabeçalhos de linha não segue a estrutura de tabelas do GFM. Por isso, alguns editores não reconhecem ou exibem essas tabelas corretamente. Foi um descuido meu ao projetar a ferramenta. Peço desculpas pelos transtornos ao ler, compartilhar ou migrar notas.

Para melhorar isso, o plugin agora converte tabelas entre Markdown e HTML. É possível preservar cabeçalhos complexos e células mescladas ao converter para HTML, ou voltar de uma tabela HTML compatível para Markdown. O GFM comum é usado quando suficiente; as extensões antigas só aparecem quando necessárias. Antes de substituir, há uma prévia do código e das possíveis diferenças de conteúdo ou aparência.

</details>

<a id="st-installation"></a>

<!-- section: installation -->
## Instalação

No Obsidian, abra “Configurações → Plugins não oficiais → Procurar”, pesquise Structural Tables, instale e ative.

Para instalar manualmente, extraia `structural-tables-<version>.zip` em `Vault/.obsidian/plugins/`, recarregue o Obsidian e ative o plug-in.

[GitHub Releases](https://github.com/ZHYX91/obsidian-structural-tables/releases/latest).

**Atualização manual:** Na pasta existente do plugin, substitua apenas `main.js`, `manifest.json` e `styles.css` por arquivos da mesma versão. Preserve `data.json` para manter suas configurações.

<a id="st-usage"></a>

<!-- section: usage -->
## Como usar

```markdown
| Região | Vendas | < |
| Trimestre | Q1 | Q2 |
| --- || --- | --- |
| Norte | 10 | 12 |
| ^ | 8 | 11 |
```

`<` mescla com a coluna anterior no código-fonte; `^` mescla com a célula acima. O `||` da linha separadora delimita os cabeçalhos de linha sem adicionar uma coluna.

Se a tabela não aparecer como esperado, use **Verificar tabelas estruturais da nota atual**. O comando aponta problemas de sintaxe sem alterar o Markdown.

Clique numa célula na pré-visualização. Enter salva e avança, Shift+Enter insere quebra de linha e Escape cancela. Arraste a alça para mover linhas ou colunas.

Conclua a edição da célula e amplie a seleção com Shift e as setas. Por padrão, `Delete` ou `Backspace` apaga o conteúdo e mantém as linhas, as colunas, os cabeçalhos e as células mescladas. Para remover linhas, colunas ou a tabela inteira, use a opção de exclusão correspondente no menu de contexto. Basta desfazer uma vez para reverter a alteração.

**Teclas de exclusão** — Limpar apenas o conteúdo · Excluir a tabela ao selecionar tudo · Excluir linhas, colunas ou tabelas inteiras

“**Transpor tabela inteira (trocar linhas e colunas)**” troca as linhas e colunas de toda a tabela, mesmo quando você seleciona só algumas células. Se o alinhamento das colunas ou a sintaxe Markdown precisar mudar, confira a confirmação. Desfazer uma vez recupera a tabela original.

### Tabelas Markdown comuns

As tabelas GFM comuns usam o editor nativo do Obsidian por padrão. Ative “Ativar o plugin em tabelas Markdown comuns” para usar os controles do Structural Tables. Se uma linha tiver mais células no Markdown que o cabeçalho, parte do conteúdo pode ficar oculta. Abra “Editar código Markdown da tabela” e corrija essas células antes de alterar a estrutura.

### Fórmulas e quebras de linha

Shift+Enter insere uma quebra visual de linha, gravada como um `<br>` compatível. Uma barra `|` não escapada dentro de uma fórmula pode ser confundida com separador de tabela. Nesse caso, o rascunho é mantido e a gravação é recusada. Dependendo do significado, use os comandos TeX `\lvert`, `\rvert` ou `\mid`.

### Colar e copiar

Para colar células copiadas ou recortadas, selecione um intervalo com as mesmas mesclagens ou uma única célula inicial não mesclada. Ao escolher uma célula, a tabela pode crescer. Se uma mesclagem ultrapassar o limite do destino, a colagem é bloqueada. Você pode desfazer tudo em uma etapa. No celular, trocar o conteúdo da área de transferência ou reiniciar o plugin ou o Obsidian faz com que as informações de mesclagem sejam esquecidas.

A conversão de tabelas HTML só acontece quando é possível manter a estrutura das células com segurança. Se não for possível preservar a formatação, o plugin pode usar a alternativa completa em texto simples ou deixar a colagem para o Obsidian. Texto simples não preserva mesclagens nem estilos. Confira o resultado no aplicativo de destino após converter para GFM comum.

### Converter em GFM comum

Clique com o botão direito na tabela e escolha “Converter em tabela GFM simples…”. No editor, você também pode posicionar o cursor no código da tabela e executar o comando de conversão para GFM simples.

O GFM aceita uma linha de cabeçalho e nenhuma célula mesclada. A prévia repete os valores mesclados e junta os cabeçalhos. Se os rótulos estiverem na lateral, experimente trocar linhas e colunas.

Copiar a prévia preserva o original. Só a substituição no editor altera a nota, e uma ação de desfazer restaura a tabela. No modo de leitura, é possível apenas copiar.

### Limites de PNG e restauração da Base

No desktop, visualize, copie ou salve o PNG da tabela inteira. Edições de células ainda não salvas não aparecem na imagem. A exportação para PNG não está disponível no celular.

Salve a nota e mova a tabela para fora de citações ou listas. Os cabeçalhos viram propriedades. Separe as células de dados mescladas antes de converter em Base. Restaurar a tabela mantém as notas de registro criadas. Depois, coloque o cursor no bloco Base e execute **Criar registro na Base atual** para adicionar um registro vazio.

O limite de exportação PNG é 8192 pixels por lado ou 16 megapixels no total. Se não for possível capturar a tabela inteira, nenhuma imagem cortada é criada. A conversão em Base cria notas de registro e o arquivo `_promotion.json`. Restaurar a tabela original não traz edições posteriores dos registros nem apaga as notas criadas.

### Converter tabelas entre Markdown e HTML

Posicione o cursor numa tabela Markdown e execute **Converter tabela Markdown atual em HTML…**. Para voltar, coloque o cursor num bloco `<table>…</table>` completo e independente no editor de código Markdown e execute **Converter tabela HTML atual em Markdown…**. Cada conversão mostra uma prévia e pode ser desfeita em uma única etapa.

É usado GFM comum sempre que suficiente; estruturas mais complexas usam `<`, `^` e `||`. Links, fórmulas e formatação avançada incompatíveis são recusados. Se cores, larguras ou outros atributos HTML forem perdidos, será necessário confirmar explicitamente. O editor visual de células não edita o HTML gerado: converta de volta para Markdown para alterar sua estrutura.

Se a edição for interrompida, use **Recuperar edições de células interrompidas** para copiar seu texto. Os rascunhos são apagados quando o Obsidian ou o plugin reinicia.

<!-- section: settings -->
## Configurações

“Geral”: idioma, colagem de HTML e avisos de conflito. “Modos de exibição”: leitura, pré-visualização, diagnósticos e edição de tabelas GFM comuns. “Aparência”: estilo, largura, espaçamento e linhas alternadas.

Escolha Seguir tema, Grade ou Tabela de três linhas. Mudar a aparência ou o idioma do plug-in não altera o Markdown nem a direção do texto da nota.

Abaixo de “Linhas e fundo” e “Layout e espaçamento”, uma tabela de exemplo mostra as alterações imediatamente. Ela usa texto fixo e não lê nem edita notas. As configurações se aplicam às tabelas de todo o cofre e são salvas automaticamente.

Células mescladas e cabeçalhos de várias linhas usam sintaxe Markdown extra que conversores comuns podem não entender. [DocWen Assistant](https://github.com/ZHYX91/obsidian-docwen-assistant/blob/main/docs/i18n/README.pt-BR.md) e o aplicativo local DocWen convertem tabelas compatíveis para Word. Nas configurações do DocWen, abra “Interpretar Markdown” e ative a extensão de entrada do Structural Tables. Exporte a nota como DOCX com o DocWen Assistant. Nas configurações do DocWen, abra “Gerar Markdown” e ative a extensão de saída do Structural Tables. Em seguida, converta o arquivo DOCX para Markdown. Essa conversão com o DocWen Assistant está disponível em computadores com Windows ou Linux.

<!-- section: limitations -->
## Limitações

O plug-in não é uma planilha e não calcula fórmulas. Não oferece estilo por célula, legendas, Markdown em blocos dentro de células ou quebras reais de linha no código-fonte da célula.

O HTML importado vira texto simples e quebras visuais `<br>` compatíveis. O GFM comum não preserva todas as mesclagens; a conversão em Base achata os cabeçalhos.

<!-- section: privacy-and-security -->
## Privacidade e segurança

As tabelas são processadas localmente, sem envio de notas ou coleta de análises. Visualizar a tabela não modifica seu Markdown.

Imagens e fontes remotas seguem o comportamento de rede do Obsidian e do tema. Não publique caminhos ou conteúdo particular em issues públicos.

<!-- section: development -->
## Desenvolvimento

Use Node.js `24.19.0` e npm `11.17.0`. Instale as dependências fixadas com `npm ci`.

[Documentação para desenvolvimento](../README.md) · [Como contribuir](../../CONTRIBUTING.md) · [Histórico de alterações](../../CHANGELOG.md) · [Política de segurança](../../SECURITY.md)

<!-- section: support -->
## Suporte

Use Q&A para dúvidas, Ideas para sugestões e GitHub Issues para problemas reproduzíveis. Informe a versão do Obsidian, o tema, o Markdown da tabela e os resultados esperado e observado.

[Q&A](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/q-a) · [Ideas](https://github.com/ZHYX91/obsidian-structural-tables/discussions/categories/ideas) · [GitHub Issues](https://github.com/ZHYX91/obsidian-structural-tables/issues/new/choose) · [Relatar um problema de segurança em particular](https://github.com/ZHYX91/obsidian-structural-tables/security/advisories/new)

Relate vulnerabilidades pelo canal privado de segurança, nunca em um issue público.

<!-- section: license -->
## Licença

[MIT](../../LICENSE) © ZhengYX
