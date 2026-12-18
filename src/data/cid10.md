# Busca local de CID-10

A tabela de consulta em português provém dos arquivos CID-10-CATEGORIAS.CSV e CID-10-SUBCATEGORIAS.CSV da edição DATASUS/CBCD 2008. Classificação da OMS, tradução brasileira do CBCD. O nome de cada diagnóstico é conservado na edição da fonte. Não substituir silenciosamente a edição usada no prontuário.

- [Fonte original do pacote CSV](http://www2.datasus.gov.br/cid10/V2008/downloads/CID10CSV.zip)
- [Cópia consultada](https://github.com/kyriosdata/cid10/tree/73a14658ad7c482f8c8f3443731b475d07e8f13d/projetos/cid-core/src/main/resources/datasus)
- [Segunda cópia para conferência](https://github.com/cleytonferrari/CidDataSus/tree/b6eb7d0fe8be752307741d156d67eacf539a186c/CIDImport/Repositorio/Resources)
- [Consulta de referência no Ministério da Saúde](https://fhir.saude.gov.br/ria/pt-BR/CodeSystem-BRCID10.html)

As duas cópias apresentam os mesmos identificadores Git para categorias (4ec3b47349c41aff0a7681b919ec3df74d3e5d1c) e subcategorias (53ed8e9921da927e7d52c5965c5018b710c5c34e). Em 17/12/2026, foram extraídos CAT e DESCRICAO para o índice de categorias e SUBCAT, DESCRICAO e CLASSIF para os resultados. Códigos de três caracteres sem subdivisão entram na busca quando constam na tabela de subcategorias.

O arquivo contém 2.045 categorias e 12.451 registros pesquisáveis. As palavras alternativas servem para localizar opções. Não converter a busca em diagnóstico, equivalência entre classificações ou preenchimento automático. Ao trocar de edição, conferir títulos, códigos descontinuados e novos, sinalização da fonte, integridade do índice e testes.
