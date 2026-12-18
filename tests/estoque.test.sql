
DO $$
DECLARE
    v_count INTEGER;
    v_function RECORD;
BEGIN
    -- TESTE 1: As três tabelas existem.
    SELECT COUNT(*)
    INTO v_count
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name IN (
          'produtos',
          'historico_alteracoes',
          'movimentacoes_estoque'
      );

    IF v_count <> 3 THEN
        RAISE EXCEPTION 'FALHA: tabelas esperadas não encontradas.';
    END IF;

    RAISE NOTICE 'OK 1: As três tabelas existem.';

    -- TESTE 2: RLS está habilitado nas três tabelas.
    SELECT COUNT(*)
    INTO v_count
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname IN (
          'produtos',
          'historico_alteracoes',
          'movimentacoes_estoque'
      )
      AND c.relrowsecurity = TRUE;

    IF v_count <> 3 THEN
        RAISE EXCEPTION 'FALHA: RLS não está habilitado em todas as tabelas.';
    END IF;

    RAISE NOTICE 'OK 2: RLS habilitado nas três tabelas.';

    -- TESTE 3: Trigger de auditoria está ativo.
    IF NOT EXISTS (
        SELECT 1
        FROM pg_trigger
        WHERE tgname = 'trigger_registrar_historico_alteracoes'
          AND tgenabled = 'O'
          AND NOT tgisinternal
    ) THEN
        RAISE EXCEPTION 'FALHA: trigger de auditoria ausente ou desabilitado.';
    END IF;

    RAISE NOTICE 'OK 3: Trigger de auditoria ativo.';

    -- TESTE 4: Trigger de atualização de data está ativo.
    IF NOT EXISTS (
        SELECT 1
        FROM pg_trigger
        WHERE tgname = 'trigger_atualizar_data_modificacao'
          AND tgenabled = 'O'
          AND NOT tgisinternal
    ) THEN
        RAISE EXCEPTION 'FALHA: trigger de atualização de data ausente ou desabilitado.';
    END IF;

    RAISE NOTICE 'OK 4: Trigger de atualização de data ativo.';

    -- TESTE 5: Função de movimentação existe e usa SECURITY DEFINER.
    SELECT p.prosecdef
    INTO v_function
    FROM pg_proc p
    WHERE p.oid = to_regprocedure(
        'public.registrar_movimentacao(uuid,text,integer,text)'
    );

    IF NOT FOUND OR v_function.prosecdef IS NOT TRUE THEN
        RAISE EXCEPTION 'FALHA: função de movimentação ausente ou sem SECURITY DEFINER.';
    END IF;

    RAISE NOTICE 'OK 5: Função de movimentação protegida.';

    -- TESTE 6: Função de auditoria existe e usa SECURITY DEFINER.
    SELECT p.prosecdef
    INTO v_function
    FROM pg_proc p
    WHERE p.oid = to_regprocedure(
        'public.registrar_historico_alteracoes()'
    );

    IF NOT FOUND OR v_function.prosecdef IS NOT TRUE THEN
        RAISE EXCEPTION 'FALHA: função de auditoria ausente ou sem SECURITY DEFINER.';
    END IF;

    RAISE NOTICE 'OK 6: Função de auditoria protegida.';

    RAISE NOTICE 'RESULTADO: todos os seis testes passaram.';
END;
$$;
