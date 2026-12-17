
-- Tabela principal de produtos
CREATE TABLE public.produtos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    codigo TEXT,
    produto TEXT NOT NULL,
    marca TEXT,
    tamanho TEXT,
    cor TEXT,

    quantidade INTEGER NOT NULL DEFAULT 0
        CHECK (quantidade >= 0),

    preco_custo INTEGER NOT NULL DEFAULT 0
        CHECK (preco_custo >= 0),

    preco_venda INTEGER NOT NULL DEFAULT 0
        CHECK (preco_venda >= 0),

    foto_path TEXT,

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

    -- Função para atualizar automaticamente a data de modificação
    CREATE OR REPLACE FUNCTION public.atualizar_data_modificacao()
    RETURNS TRIGGER
    LANGUAGE plpgsql
    AS $$
    BEGIN
        NEW.atualizado_em = NOW();

        RETURN NEW;
    END;
    $$;


    -- Trigger executado antes de atualizar um produto
    CREATE TRIGGER trigger_atualizar_data_modificacao
    BEFORE UPDATE ON public.produtos
    FOR EACH ROW
    EXECUTE FUNCTION public.atualizar_data_modificacao();
    

    -- Tabela de histórico de alterações cadastrais
    CREATE TABLE public.historico_alteracoes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        produto_id UUID NOT NULL REFERENCES public.produtos(id)
            ON DELETE RESTRICT,

        usuario_id UUID REFERENCES auth.users(id)
            ON DELETE SET NULL,

        campo TEXT NOT NULL,
        valor_anterior TEXT,
        valor_novo TEXT,

        alterado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Função para registrar alterações cadastrais
    CREATE OR REPLACE FUNCTION public.registrar_historico_alteracoes()
    RETURNS TRIGGER
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = ''
    AS $$
    BEGIN

        IF OLD.codigo IS DISTINCT FROM NEW.codigo THEN
            INSERT INTO public.historico_alteracoes
                (produto_id, usuario_id, campo, valor_anterior, valor_novo)
            VALUES
                (NEW.id, auth.uid(), 'codigo', OLD.codigo, NEW.codigo);
        END IF;

        IF OLD.produto IS DISTINCT FROM NEW.produto THEN
            INSERT INTO public.historico_alteracoes
                (produto_id, usuario_id, campo, valor_anterior, valor_novo)
            VALUES
                (NEW.id, auth.uid(), 'produto', OLD.produto, NEW.produto);
        END IF;

        IF OLD.marca IS DISTINCT FROM NEW.marca THEN
            INSERT INTO public.historico_alteracoes
                (produto_id, usuario_id, campo, valor_anterior, valor_novo)
            VALUES
                (NEW.id, auth.uid(), 'marca', OLD.marca, NEW.marca);
        END IF;

        IF OLD.tamanho IS DISTINCT FROM NEW.tamanho THEN
            INSERT INTO public.historico_alteracoes
                (produto_id, usuario_id, campo, valor_anterior, valor_novo)
            VALUES
                (NEW.id, auth.uid(), 'tamanho', OLD.tamanho, NEW.tamanho);
        END IF;

        IF OLD.cor IS DISTINCT FROM NEW.cor THEN
            INSERT INTO public.historico_alteracoes
                (produto_id, usuario_id, campo, valor_anterior, valor_novo)
            VALUES
                (NEW.id, auth.uid(), 'cor', OLD.cor, NEW.cor);
        END IF;

        IF OLD.preco_custo IS DISTINCT FROM NEW.preco_custo THEN
            INSERT INTO public.historico_alteracoes
                (produto_id, usuario_id, campo, valor_anterior, valor_novo)
            VALUES
                (NEW.id, auth.uid(), 'preco_custo',
                OLD.preco_custo::TEXT, NEW.preco_custo::TEXT);
        END IF;

        IF OLD.preco_venda IS DISTINCT FROM NEW.preco_venda THEN
            INSERT INTO public.historico_alteracoes
                (produto_id, usuario_id, campo, valor_anterior, valor_novo)
            VALUES
                (NEW.id, auth.uid(), 'preco_venda',
                OLD.preco_venda::TEXT, NEW.preco_venda::TEXT);
        END IF;

        IF OLD.foto_path IS DISTINCT FROM NEW.foto_path THEN
            INSERT INTO public.historico_alteracoes
                (produto_id, usuario_id, campo, valor_anterior, valor_novo)
            VALUES
                (NEW.id, auth.uid(), 'foto_path', OLD.foto_path, NEW.foto_path);
        END IF;

        RETURN NEW;
    END;
    $$;

    ALTER FUNCTION public.registrar_historico_alteracoes()
    OWNER TO postgres;

    -- Trigger para registrar alterações cadastrais
    CREATE TRIGGER trigger_registrar_historico_alteracoes
    AFTER UPDATE ON public.produtos
    FOR EACH ROW
    EXECUTE FUNCTION public.registrar_historico_alteracoes();


    REVOKE ALL ON FUNCTION public.registrar_historico_alteracoes()
    FROM PUBLIC, anon, authenticated;

    -- Ativar segurança por linha
    ALTER TABLE public.produtos
    ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.historico_alteracoes
    ENABLE ROW LEVEL SECURITY;

    -- Permissões de acesso à tabela de produtos

    CREATE POLICY "Usuarios podem consultar produtos"
    ON public.produtos
    FOR SELECT
    TO authenticated
    USING (true);


    CREATE POLICY "Usuarios podem cadastrar produtos"
    ON public.produtos
    FOR INSERT
    TO authenticated
    WITH CHECK (true);


    CREATE POLICY "Usuarios podem alterar produtos"
    ON public.produtos
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);


    -- Permitir acesso ao schema public
    GRANT USAGE ON SCHEMA public TO authenticated;

    -- Permissões operacionais sobre produtos
    GRANT SELECT
    ON TABLE public.produtos
    TO authenticated;


    -- Impedir exclusão física de produtos
    REVOKE DELETE
    ON TABLE public.produtos
    FROM PUBLIC, anon, authenticated;


    -- Impedir escrita direta no histórico cadastral
    REVOKE INSERT, UPDATE, DELETE
    ON TABLE public.historico_alteracoes
    FROM PUBLIC, anon, authenticated;


    -- Permitir apenas consulta do histórico
    GRANT SELECT
    ON TABLE public.historico_alteracoes
    TO authenticated;

    -- Usuários autenticados podem consultar o histórico
    CREATE POLICY "Usuarios podem consultar historico"
    ON public.historico_alteracoes
    FOR SELECT
    TO authenticated
    USING (true);

    -- Remover permissões gerais de inclusão e atualização
    REVOKE INSERT, UPDATE
    ON TABLE public.produtos
    FROM PUBLIC, anon, authenticated;


    -- Permitir cadastrar produtos sem informar a quantidade
    GRANT INSERT (
        codigo,
        produto,
        marca,
        tamanho,
        cor,
        preco_custo,
        preco_venda,
        foto_path
    )
    ON TABLE public.produtos
    TO authenticated;


    -- Permitir alterar dados cadastrais, exceto a quantidade
    GRANT UPDATE (
        codigo,
        produto,
        marca,
        tamanho,
        cor,
        preco_custo,
        preco_venda,
        foto_path
    )
    ON TABLE public.produtos
    TO authenticated;

    -- Tabela de movimentações de estoque
    CREATE TABLE public.movimentacoes_estoque (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        produto_id UUID NOT NULL REFERENCES public.produtos(id)
            ON DELETE RESTRICT,

        usuario_id UUID REFERENCES auth.users(id)
            ON DELETE SET NULL,

        tipo TEXT NOT NULL
            CHECK (tipo IN ('ENTRADA', 'SAIDA')),

        quantidade INTEGER NOT NULL
            CHECK (quantidade > 0),

        saldo_anterior INTEGER NOT NULL
            CHECK (saldo_anterior >= 0),

        saldo_posterior INTEGER NOT NULL
            CHECK (saldo_posterior >= 0),

        observacao TEXT,

        criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Garantir que o saldo corresponda à movimentação
    ALTER TABLE public.movimentacoes_estoque
    ADD CONSTRAINT movimentacao_saldo_coerente
    CHECK (
        (
            tipo = 'ENTRADA'
            AND saldo_posterior = saldo_anterior + quantidade
        )
        OR
        (
            tipo = 'SAIDA'
            AND saldo_posterior = saldo_anterior - quantidade
        )
    );

    -- Ativar segurança por linha nas movimentações
    ALTER TABLE public.movimentacoes_estoque
    ENABLE ROW LEVEL SECURITY;

    -- Usuários autenticados podem consultar movimentações
    CREATE POLICY "Usuarios podem consultar movimentacoes"
    ON public.movimentacoes_estoque
    FOR SELECT
    TO authenticated
    USING (true);

    -- Retirar permissões de escrita direta

    REVOKE INSERT, UPDATE, DELETE
    ON TABLE public.movimentacoes_estoque
    FROM PUBLIC, anon, authenticated;

    -- Permitir consulta das movimentações
    GRANT SELECT
    ON TABLE public.movimentacoes_estoque
    TO authenticated;

    -- Função para realizar entradas e saídas de estoque
    CREATE OR REPLACE FUNCTION public.registrar_movimentacao(
        p_produto_id UUID,
        p_tipo TEXT,
        p_quantidade INTEGER,
        p_observacao TEXT DEFAULT NULL
    )
    RETURNS INTEGER
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = ''
    AS $$
    DECLARE
        v_saldo_anterior INTEGER;
        v_saldo_posterior INTEGER;
        v_usuario_id UUID;
    BEGIN
        -- Identificar o usuário autenticado
        v_usuario_id := auth.uid();

        IF v_usuario_id IS NULL THEN
            RAISE EXCEPTION 'Usuário não autenticado.';
        END IF;

        -- Validar o tipo de movimentação
        IF p_tipo IS NULL OR p_tipo NOT IN ('ENTRADA', 'SAIDA') THEN
            RAISE EXCEPTION 'Tipo de movimentação inválido.';
        END IF;

        -- Validar a quantidade
        IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
            RAISE EXCEPTION 'A quantidade deve ser maior que zero.';
        END IF;

        -- Buscar o produto e bloquear sua linha
        -- até o término da transação
        SELECT quantidade
        INTO v_saldo_anterior
        FROM public.produtos
        WHERE id = p_produto_id
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Produto não encontrado.';
        END IF;

        -- Calcular o novo saldo
        IF p_tipo = 'ENTRADA' THEN
            v_saldo_posterior := v_saldo_anterior + p_quantidade;
        ELSE
            IF p_quantidade > v_saldo_anterior THEN
                RAISE EXCEPTION 'Estoque insuficiente.';
            END IF;

            v_saldo_posterior := v_saldo_anterior - p_quantidade;
        END IF;

        -- Atualizar a quantidade do produto
        UPDATE public.produtos
        SET quantidade = v_saldo_posterior
        WHERE id = p_produto_id;

        -- Registrar a movimentação
        INSERT INTO public.movimentacoes_estoque (
            produto_id,
            usuario_id,
            tipo,
            quantidade,
            saldo_anterior,
            saldo_posterior,
            observacao
        )
        VALUES (
            p_produto_id,
            v_usuario_id,
            p_tipo,
            p_quantidade,
            v_saldo_anterior,
            v_saldo_posterior,
            p_observacao
        );

        -- Retornar o novo saldo
        RETURN v_saldo_posterior;
    END;
    $$;

    ALTER FUNCTION public.registrar_movimentacao(UUID, TEXT, INTEGER, TEXT)
    OWNER TO postgres;

    REVOKE ALL ON FUNCTION public.registrar_movimentacao(UUID, TEXT, INTEGER, TEXT)
    FROM PUBLIC, anon, authenticated;

    GRANT EXECUTE ON FUNCTION public.registrar_movimentacao(UUID, TEXT, INTEGER, TEXT)
    TO authenticated;
