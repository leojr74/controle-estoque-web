
BEGIN;

-- Simula a identidade da conta de teste.
SELECT set_config(
    'request.jwt.claim.sub',
    '12b768f3-235c-45da-b54d-2a8168fde834',
    true
);

SELECT set_config(
    'request.jwt.claims',
    '{"sub":"12b768f3-235c-45da-b54d-2a8168fde834","role":"authenticated"}',
    true
);

-- Executa as operações com o papel de usuário autenticado.
SET LOCAL ROLE authenticated;

DO $$
DECLARE
    v_produto_id UUID;
    v_saldo INTEGER;
    v_contagem INTEGER;
BEGIN
    -- TESTE 1: cadastrar produto.
    INSERT INTO public.produtos (
        produto,
        marca,
        preco_custo,
        preco_venda
    )
    VALUES (
        'PRODUTO TESTE AUTOMATIZADO',
        'MARCA TESTE',
        10000,
        15000
    )
    RETURNING id INTO v_produto_id;

    SELECT quantidade
    INTO v_saldo
    FROM public.produtos
    WHERE id = v_produto_id;

    IF v_saldo <> 0 THEN
        RAISE EXCEPTION 'FALHA: produto não iniciou com saldo zero.';
    END IF;

    RAISE NOTICE 'OK 1: produto cadastrado com saldo zero.';

    -- TESTE 2: entrada de 10 unidades.
    PERFORM public.registrar_movimentacao(
        v_produto_id,
        'ENTRADA',
        10,
        'Teste de entrada'
    );

    -- TESTE 3: saída de 4 unidades.
    PERFORM public.registrar_movimentacao(
        v_produto_id,
        'SAIDA',
        4,
        'Teste de saída'
    );

    SELECT quantidade
    INTO v_saldo
    FROM public.produtos
    WHERE id = v_produto_id;

    IF v_saldo <> 6 THEN
        RAISE EXCEPTION 'FALHA: saldo final deveria ser 6, mas é %.', v_saldo;
    END IF;

    RAISE NOTICE 'OK 2 e 3: entrada e saída registradas. Saldo final: 6.';

    -- TESTE 4: verificar histórico das movimentações.
    SELECT COUNT(*)
    INTO v_contagem
    FROM public.movimentacoes_estoque
    WHERE produto_id = v_produto_id
      AND usuario_id = '12b768f3-235c-45da-b54d-2a8168fde834'::UUID;

    IF v_contagem <> 2 THEN
        RAISE EXCEPTION 'FALHA: deveriam existir duas movimentações.';
    END IF;

    RAISE NOTICE 'OK 4: duas movimentações registradas com o usuário correto.';

    -- TESTE 5: alteração cadastral e auditoria.
    UPDATE public.produtos
    SET marca = 'MARCA ALTERADA'
    WHERE id = v_produto_id;

    SELECT COUNT(*)
    INTO v_contagem
    FROM public.historico_alteracoes
    WHERE produto_id = v_produto_id
      AND usuario_id = '12b768f3-235c-45da-b54d-2a8168fde834'::UUID
      AND campo = 'marca'
      AND valor_anterior = 'MARCA TESTE'
      AND valor_novo = 'MARCA ALTERADA';

    IF v_contagem <> 1 THEN
        RAISE EXCEPTION 'FALHA: auditoria da alteração cadastral não foi registrada corretamente.';
    END IF;

    RAISE NOTICE 'OK 5: alteração cadastral registrada no histórico.';

    -- TESTE 6: impedir alteração direta da quantidade.
    BEGIN
        UPDATE public.produtos
        SET quantidade = 999
        WHERE id = v_produto_id;

        RAISE EXCEPTION 'FALHA: foi permitida alteração direta da quantidade.';
    EXCEPTION
        WHEN insufficient_privilege THEN
            RAISE NOTICE 'OK 6: alteração direta da quantidade foi bloqueada.';
    END;

    RAISE NOTICE 'RESULTADO: todos os testes funcionais passaram.';
END;
$$;

-- Desfaz todos os registros criados neste teste.
ROLLBACK;
