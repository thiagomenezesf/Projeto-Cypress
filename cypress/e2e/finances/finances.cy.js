/// <reference types="cypress" />

//Suíte de Testes: Transações
describe('Transações', () => {

    //Caso de Teste 01: Cadastrar Nova Transação - Entrada
    it('Cadastrar Nova Transação - Entrada', () => {
        //Definindo a Página a ser Testada
        cy.visit("https://dev-finance.netlify.app/")

        //Selecionando a Opção para se Cadastrar Nova Transação - Entrada
        cy.contains("Nova Transação").click();

        //Inserindo o Conteúdo da Descrição
        cy.get('#description').type("Manutenção no Site do IFSP-SBV");

        //Inserindo o Conteúdo do Valor
        cy.get('#amount').type("500");

        //Inserindo o Conteúdo da Data -> Máscara obrigatória: yyyy-mm-dd
        cy.get('#date').type("2023-10-20");

        //Selecionando a opção para Salvar a Transação
        cy.contains('button', 'Salvar').click();

        //Assertion para verificar se tivemos sucesso ou falha
        cy.get("tbody tr td.description").should("have.text", "Manutenção no Site do IFSP-SBV");
    });

    //Caso de Teste 02: Cadastrar Nova Transação - Saída
    it('Cadastrar Nova Transação - Saída', () => {
        //Definindo a Página a ser Testada
        cy.visit("https://dev-finance.netlify.app/")

        //Selecionando a Opção para se Cadastrar Nova Transação - Saída
        cy.contains("Nova Transação").click();

        //Inserindo o Conteúdo da Descrição
        cy.get('#description').type("Pagamento da Infraestrutura");

        //Inserindo o Conteúdo do Valor
        cy.get('#amount').type("-270");

        //Inserindo o Conteúdo da Data -> Máscara obrigatória: yyyy-mm-dd
        cy.get('#date').type("2023-10-21");

        //Selecionando a opção para Salvar a Transação
        cy.contains('button', 'Salvar').click();

        //Assertion para verificar se tivemos sucesso ou falha
        cy.get("tbody tr td.description").should("have.text", "Pagamento da Infraestrutura");
    });

    //Caso de Teste 03: Cadastrar Nova Transação - Saída Refatorada - Functiona
    it('Cadastrar Nova Transação - Saída Refatorada - Function', () => {
        criarTransacao("Pagamento da Infraestrutura", "-270", "2023-10-21");

        cy.get("tbody tr td.description").should("have.text", "Pagamento da Infraestrutura");
    });

    //Caso de Teste 04: Excluir Transação - Opção 1
    it('Excluir Transação - Opção 1', () => {
        criarTransacao('teste', '2000', '2025-11-18');

        cy.get('table tbody tr td img').click();

        cy.get('table tbody').find('tr').should('not.exist');
    });

    //Caso de Teste 05: Excluir Transação - Opção 2
    it('Excluir Transação - Opção 2', () => {
        const descricaoExclusao = 'Transacao para Excluir';
        
        criarTransacao(descricaoExclusao, '100', '2025-11-18');

        cy.contains('td', descricaoExclusao).parent().find('img').click();

        cy.contains('td', descricaoExclusao).should('not.exist');
    });

    //Caso de Teste 06: Somatório do Card de Entrada
    it('Somatório do Card de Entrada', () => {
        cy.visit("https://dev-finance.netlify.app/")

        criarTransacao("Freelance", "500", "2025-10-10")
        criarTransacao("Venda", "100", "2025-10-10")
        criarTransacao("Despesa", "-50", "2025-10-10")

        let somaEntradas = 0;

        cy.get('#data-table tbody tr .income').each(($linha) => {

            cy.wrap($linha)
                .invoke('text')
                .then(textoEntrada => {

                    const valorFormatado = parseFloat(
                        textoEntrada.replace(/[R$\s.]/g, '').replace(',', '.')
                    );

                    somaEntradas += valorFormatado;
                });

        }).then(() => {
            cy.log("Soma das Entradas: ", somaEntradas);
        });

    });

    //Caso de Teste 07: Somatório do Card de Saída
    it('Somatório do Card de Saída', () => {
        cy.visit("https://dev-finance.netlify.app/")

        criarTransacao("Bônus", "100", "2025-10-10")
        criarTransacao("Aluguel", "-1200", "2025-10-10")
        criarTransacao("Mercado", "-450", "2025-10-10")

        let somaSaidas = 0;

        cy.get('#data-table tbody tr .expense').each(($linha) => {

            cy.wrap($linha)
                .invoke('text')
                .then(textoSaida => {

                    const valorFormatado = parseFloat(
                        textoSaida.replace(/[R$\s.]/g, '').replace(',', '.')
                    );

                    somaSaidas += valorFormatado;
                });

        }).then(() => {
            cy.log("Soma das Saídas: ", somaSaidas);
        });
    });

    //Caso de Teste 08: Somatório do Card de Total
    it('Somatório do Card de Total', () => {
        cy.visit("https://dev-finance.netlify.app/")

        criarTransacao("Salário Mensal", "3000", "2025-12-12")
        criarTransacao("Dívida", "-1500", "2025-12-12")

        cy.get('#totalDisplay')
            .invoke('text')
            .then((textoTotal) => {
                const saldoFinal = parseFloat(
                    textoTotal.replace(/[R$\s.]/g, '').replace(',', '.')
                );

                cy.log("Valor Final no Display =", saldoFinal);
            });
    });

    //Caso de Teste 09: Cadastrar Nova Transação com Valores Nulos
    it('Cadastrar Nova Transação com Valores Nulos', () => {
        cy.visit("https://dev-finance.netlify.app/")

        const alertStub = cy.stub().as('meuAlerta');

        cy.on('window:alert', alertStub);

        cy.contains("Nova Transação").click();
        cy.get('#description').type('Teste vazio');
        cy.get('#date').type('2025-01-01');


        cy.contains('button', 'Salvar').click()
            .then(() => {
                expect(alertStub.getCall(0)).to.be.calledWith('Por favor, preencha todos os campos corretamente');
            });
    });
});

// Método para Cadastrar novas Transações
function criarTransacao(descricao, valor, data_transacao) {
    cy.visit("https://dev-finance.netlify.app/")

    cy.contains("Nova Transação").click();

    cy.get('#description').type(descricao);

    cy.get('#amount').type(valor);

    //yyyy-mm-dd
    cy.get('#date').type(data_transacao);

    cy.contains('button', 'Salvar').click();
}