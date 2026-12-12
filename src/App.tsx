
import { useState, useEffect, type FormEvent } from 'react'
import './App.css'

type Cemiterio = {
  id: number
  nome: string
  cidade: string
  estado: string
  situacao: 'ativo' | 'inativo'
}

type Usuario = {
  id: number
  nomeCompleto: string
  nomeUsuario: string
  senha: string
  cemiterioId: number
  tipoAcesso: 'responsavel' | 'funcionario'
  situacao?: 'ativo' | 'bloqueado'
}

function App() {
  const [logado, setLogado] = useState(false)
  const [pagina, setPagina] = useState('inicio')

  const [cemiterioSelecionado, setCemiterioSelecionado] =
    useState<number | null>(() => {
      const salvo = localStorage.getItem('cemiterioSelecionado')
      return salvo ? Number(salvo) : null
    })

  const [cemiterios, setCemiterios] = useState<Cemiterio[]>(() => {
    const dadosSalvos = localStorage.getItem('cemiterios')

    try {
      return dadosSalvos ? JSON.parse(dadosSalvos) : []
    } catch {
      return []
    }
  })

  const [nome, setNome] = useState('')
  const [cidade, setCidade] = useState('')
  const [estado, setEstado] = useState('')
  const [situacao, setSituacao] = useState<'ativo' | 'inativo'>('ativo')

  const [usuarios, setUsuarios] = useState<Usuario[]>(() => {
    const dadosSalvos = localStorage.getItem('usuarios')

    try {
      return dadosSalvos ? JSON.parse(dadosSalvos) : []
    } catch {
      return []
    }
  })

  const [nomeCompleto, setNomeCompleto] = useState('')
  const [nomeUsuario, setNomeUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [cemiterioId, setCemiterioId] = useState('')
  const [tipoAcesso, setTipoAcesso] = useState<
    'responsavel' | 'funcionario'
  >('responsavel')

  const [mensagem, setMensagem] = useState('')
  const [pesquisaAcesso, setPesquisaAcesso] = useState('')

  // SALVAR CEMITERIOS
  useEffect(() => {
    localStorage.setItem('cemiterios', JSON.stringify(cemiterios))
  }, [cemiterios])

  // SALVAR USUARIOS
  useEffect(() => {
    localStorage.setItem('usuarios', JSON.stringify(usuarios))
  }, [usuarios])

  // SALVAR CEMITERIO SELECIONADO
  useEffect(() => {
    if (cemiterioSelecionado !== null) {
      localStorage.setItem(
        'cemiterioSelecionado',
        String(cemiterioSelecionado)
      )
    } else {
      localStorage.removeItem('cemiterioSelecionado')
    }
  }, [cemiterioSelecionado])

  // CADASTRAR CEMITERIO
  function cadastrarCemiterio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const nomeLimpo = nome.trim()
    const cidadeLimpa = cidade.trim()
    const estadoLimpo = estado.trim().toUpperCase()

    if (!nomeLimpo || !cidadeLimpa || !estadoLimpo) {
      setMensagem('Preencha todos os campos.')
      return
    }

    const existe = cemiterios.some(
      c =>
        c.nome.toLowerCase() === nomeLimpo.toLowerCase() &&
        c.cidade.toLowerCase() === cidadeLimpa.toLowerCase() &&
        c.estado.toLowerCase() === estadoLimpo.toLowerCase()
    )

    if (existe) {
      setMensagem('Este cemitério já está cadastrado nesta cidade.')
      return
    }

    const novoCemiterio: Cemiterio = {
      id: Date.now(),
      nome: nomeLimpo,
      cidade: cidadeLimpa,
      estado: estadoLimpo,
      situacao
    }

    setCemiterios(prev => [...prev, novoCemiterio])

    setNome('')
    setCidade('')
    setEstado('')
    setSituacao('ativo')

    setMensagem('Cemitério cadastrado com sucesso!')
  }

  // ALTERAR SITUACAO DO CEMITERIO
  function alterarSituacao(id: number) {
    setCemiterios(prev =>
      prev.map(cemiterio =>
        cemiterio.id === id
          ? {
              ...cemiterio,
              situacao:
                cemiterio.situacao === 'ativo'
                  ? 'inativo'
                  : 'ativo'
            }
          : cemiterio
      )
    )

    setMensagem('Situação do cemitério alterada!')
  }

  // EXCLUIR CEMITERIO
  function excluirCemiterio(id: number) {
    const confirmar = window.confirm(
      'Deseja realmente excluir este cemitério? Os usuários vinculados também serão removidos.'
    )

    if (!confirmar) return

    setCemiterios(prev => prev.filter(c => c.id !== id))

    setUsuarios(prev =>
      prev.filter(usuario => usuario.cemiterioId !== id)
    )

    if (cemiterioSelecionado === id) {
      setCemiterioSelecionado(null)
    }

    setMensagem('Cemitério excluído com sucesso!')
  }

  // CADASTRAR USUARIO
  function cadastrarUsuario(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const nomeLimpo = nomeCompleto.trim()
    const usuarioLimpo = nomeUsuario.trim()

    if (!nomeLimpo || !usuarioLimpo || !senha || !cemiterioId) {
      setMensagem('Preencha todos os campos do usuário.')
      return
    }

    const usuarioExiste = usuarios.some(
      usuario =>
        usuario.nomeUsuario.toLowerCase() === usuarioLimpo.toLowerCase()
    )

    if (usuarioExiste) {
      setMensagem('Este nome de usuário já está cadastrado.')
      return
    }

    const cemiterioDoCadastro = cemiterios.find(
      c => c.id === Number(cemiterioId)
    )

    if (
      !cemiterioDoCadastro ||
      cemiterioDoCadastro.situacao !== 'ativo'
    ) {
      setMensagem('Selecione um cemitério ativo.')
      return
    }

    const novoUsuario: Usuario = {
      id: Date.now(),
      nomeCompleto: nomeLimpo,
      nomeUsuario: usuarioLimpo,
      senha,
      cemiterioId: Number(cemiterioId),
      tipoAcesso,
      situacao: 'ativo'
    }

    setUsuarios(prev => [...prev, novoUsuario])

    setNomeCompleto('')
    setNomeUsuario('')
    setSenha('')
    setCemiterioId('')
    setTipoAcesso('responsavel')

    setMensagem('Usuário cadastrado com sucesso!')
  }

  // EXCLUIR USUARIO
  function excluirUsuario(id: number) {
    const confirmar = window.confirm(
      'Deseja realmente excluir este usuário?'
    )

    if (!confirmar) return

    setUsuarios(prev => prev.filter(usuario => usuario.id !== id))

    setMensagem('Usuário excluído com sucesso!')
  }

  // BLOQUEAR OU REATIVAR USUARIO
  function alterarSituacaoUsuario(id: number) {
    setUsuarios(prev =>
      prev.map(usuario =>
        usuario.id === id
          ? {
              ...usuario,
              situacao:
                (usuario.situacao ?? 'ativo') === 'ativo'
                  ? 'bloqueado'
                  : 'ativo'
            }
          : usuario
      )
    )

    setMensagem('Situação do acesso alterada com sucesso!')
  }

  // INDICADORES GERAIS
  const totalCemiterios = cemiterios.length

  const cemiteriosAtivos = cemiterios.filter(
    c => c.situacao === 'ativo'
  ).length

  const cemiteriosInativos = cemiterios.filter(
    c => c.situacao === 'inativo'
  ).length

  const totalUsuarios = usuarios.length

  const usuariosAtivos = usuarios.filter(
    u => (u.situacao ?? 'ativo') === 'ativo'
  ).length

  const usuariosBloqueados = usuarios.filter(
    u => u.situacao === 'bloqueado'
  ).length

  const totalResponsaveis = usuarios.filter(
    u => u.tipoAcesso === 'responsavel'
  ).length

  const totalFuncionarios = usuarios.filter(
    u => u.tipoAcesso === 'funcionario'
  ).length

  // DADOS DO CEMITERIO SELECIONADO
  const cemiterioAtual = cemiterios.find(
    c => c.id === cemiterioSelecionado
  )

  const usuariosDoCemiterio = usuarios.filter(
    u => u.cemiterioId === cemiterioSelecionado
  )

  const totalUsuariosCemiterio = usuariosDoCemiterio.length

  const totalResponsaveisCemiterio = usuariosDoCemiterio.filter(
    u => u.tipoAcesso === 'responsavel'
  ).length

  const totalFuncionariosCemiterio = usuariosDoCemiterio.filter(
    u => u.tipoAcesso === 'funcionario'
  ).length

  // LOGIN DEMONSTRATIVO
  if (!logado) {
    return (
      <div className="tela-login">
        <div className="login-detalhe login-detalhe-1"></div>
        <div className="login-detalhe login-detalhe-2"></div>

        <div className="cartao-login">
          <div className="login-logo">
            <span>🕊️</span>
          </div>

          <div className="login-marca">
            <h1>MEMORIAL MAP</h1>
            <p>Painel administrativo</p>
          </div>

          <div className="login-divisor"></div>

          <div className="login-boas-vindas">
            <h2>Bem-vindo!</h2>
            <p>
              Acesse sua área administrativa e gerencie o sistema.
            </p>
          </div>

          <form className="form-login">
            <div className="campo-login">
              <label htmlFor="usuario">Usuário</label>

              <div className="login-input">
                <span className="login-input-icone">♙</span>

                <input
                  id="usuario"
                  type="text"
                  placeholder="Digite seu usuário"
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="campo-login">
              <label htmlFor="senha">Senha</label>

              <div className="login-input">
                <span className="login-input-icone">♧</span>

                <input
                  id="senha"
                  type="password"
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              className="botao-login"
              type="button"
              onClick={() => setLogado(true)}
            >
              <span>Entrar no painel</span>
              <span className="login-seta">→</span>
            </button>
          </form>

          <div className="login-rodape">
            <span className="login-rodape-linha"></span>
            <p>MEMORIAL MAP</p>
            <span className="login-rodape-linha"></span>
          </div>

          <p className="login-copyright">
            © 2026 Memorial Map · Painel administrativo
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="painel">
      <aside className="menu-lateral">
        <div className="logo">
          <span className="logo-simbolo">🕊️</span>

          <div>
            <h2>MEMORIAL</h2>
            <h2>MAP</h2>
            <p>Painel administrativo</p>
          </div>
        </div>

        <nav>
          <p className="menu-titulo">MENU PRINCIPAL</p>

          <a
            href="#"
            className={`menu-item ${pagina === 'inicio' ? 'ativo' : ''}`}
            onClick={e => {
              e.preventDefault()
              setPagina('inicio')
              setMensagem('')
            }}
          >
            <span>⌂</span> Início
          </a>

          <a
            href="#"
            className={`menu-item ${pagina === 'cemiterios' ? 'ativo' : ''}`}
            onClick={e => {
              e.preventDefault()
              setPagina('cemiterios')
              setMensagem('')
            }}
          >
            <span>⚰</span> Cemitérios
          </a>

          <a
            href="#"
            className={`menu-item ${pagina === 'responsaveis' ? 'ativo' : ''}`}
            onClick={e => {
              e.preventDefault()
              setPagina('responsaveis')
              setMensagem('')
            }}
          >
            <span>♙</span> Responsáveis
          </a>

          <a
            href="#"
            className={`menu-item ${pagina === 'aprovacoes' ? 'ativo' : ''}`}
            onClick={e => {
              e.preventDefault()
              setPagina('aprovacoes')
              setMensagem('')
            }}
          >
            <span>✓</span> Aprovações
            <span className="quantidade">0</span>
          </a>

          <a
            href="#"
            className={`menu-item ${pagina === 'usuarios' ? 'ativo' : ''}`}
            onClick={e => {
              e.preventDefault()
              setPagina('usuarios')
              setMensagem('')
            }}
          >
            <span>♙</span> Gerenciar usuários
          </a>

          <a
            href="#"
            className={`menu-item ${
              pagina === 'monitoramento' ? 'ativo' : ''
            }`}
            onClick={e => {
              e.preventDefault()
              setPagina('monitoramento')
              setMensagem('')
            }}
          >
            <span>◉</span> Monitoramento
          </a>
        </nav>

        <div className="menu-rodape">
          <div className="avatar">A</div>

          <div>
            <strong>Administrador</strong>
            <p>Gestão do sistema</p>
          </div>
        </div>
      </aside>

      <main className="conteudo">
        {mensagem && (
          <div className="mensagem-sucesso">
            {mensagem}
          </div>
        )}

        {/* MONITORAMENTO DE ACESSOS */}
        {pagina === 'monitoramento' ? (
          <section className="usuarios">
            <header className="cabecalho">
              <div>
                <p className="subtitulo">CONTROLE DO SISTEMA</p>
                <h1>Monitoramento de acessos</h1>

                <p className="descricao">
                  Acompanhe os usuários e gerencie os acessos de cada cemitério.
                </p>
              </div>
            </header>

            <section className="resumo">
              <div className="cartoes">
                <article className="cartao">
                  <div className="cartao-topo">
                    <span className="cartao-icone azul">♙</span>
                    <span className="cartao-legenda">TOTAL</span>
                  </div>

                  <p className="cartao-numero">{totalUsuarios}</p>
                  <h3>Usuários cadastrados</h3>
                </article>

                <article className="cartao">
                  <div className="cartao-topo">
                    <span className="cartao-icone azul">✓</span>
                    <span className="cartao-legenda">ATIVOS</span>
                  </div>

                  <p className="cartao-numero">{usuariosAtivos}</p>
                  <h3>Acessos ativos</h3>
                </article>

                <article className="cartao">
                  <div className="cartao-topo">
                    <span className="cartao-icone laranja">⊘</span>
                    <span className="cartao-legenda">BLOQUEADOS</span>
                  </div>

                  <p className="cartao-numero">{usuariosBloqueados}</p>
                  <h3>Acessos bloqueados</h3>
                </article>

                <article className="cartao">
                  <div className="cartao-topo">
                    <span className="cartao-icone dourado">⚰</span>
                    <span className="cartao-legenda">UNIDADES</span>
                  </div>

                  <p className="cartao-numero">{totalCemiterios}</p>
                  <h3>Cemitérios cadastrados</h3>
                </article>
              </div>
            </section>

            <div className="cartao">
              <h2>Resumo dos perfis</h2>

              <p>
                Responsáveis cadastrados: <strong>{totalResponsaveis}</strong>
              </p>

              <p>
                Funcionários cadastrados: <strong>{totalFuncionarios}</strong>
              </p>

              <p>
                Cemitérios ativos: <strong>{cemiteriosAtivos}</strong>
              </p>

              <p>
                Cemitérios inativos: <strong>{cemiteriosInativos}</strong>
              </p>
            </div>

            <div className="cartao">
              <h2>Pesquisar acessos</h2>

              <p>Pesquise pelo nome, login ou cemitério.</p>

              <div className="campo-formulario">
                <label>Buscar usuário</label>

                <input
                  type="text"
                  value={pesquisaAcesso}
                  onChange={e => setPesquisaAcesso(e.target.value)}
                  placeholder="Digite um nome, login ou cemitério..."
                />
              </div>
            </div>

            <div className="cartao">
              <h2>Usuários monitorados</h2>

              <p>Total de registros: {totalUsuarios}</p>

              {usuarios.length === 0 ? (
                <p>Nenhum usuário cadastrado no sistema.</p>
              ) : (
                usuarios
                  .filter(usuario => {
                    const cemiterio = cemiterios.find(
                      c => c.id === usuario.cemiterioId
                    )

                    const busca = pesquisaAcesso.toLowerCase()

                    return (
                      usuario.nomeCompleto.toLowerCase().includes(busca) ||
                      usuario.nomeUsuario.toLowerCase().includes(busca) ||
                      (cemiterio?.nome.toLowerCase().includes(busca) ?? false)
                    )
                  })
                  .map(usuario => {
                    const cemiterio = cemiterios.find(
                      c => c.id === usuario.cemiterioId
                    )

                    const ativo = (usuario.situacao ?? 'ativo') === 'ativo'

                    return (
                      <article className="etapa" key={usuario.id}>
                        <div>
                          <strong>{usuario.nomeCompleto}</strong>

                          <p>Login: {usuario.nomeUsuario}</p>

                          <p>
                            Cemitério:{' '}
                            {cemiterio
                              ? `${cemiterio.nome} - ${cemiterio.cidade}/${cemiterio.estado}`
                              : 'Não encontrado'}
                          </p>

                          <p>
                            Perfil:{' '}
                            {usuario.tipoAcesso === 'responsavel'
                              ? 'Responsável'
                              : 'Funcionário'}
                          </p>

                          <p>
                            Situação:{' '}
                            <strong>{ativo ? 'Ativo' : 'Bloqueado'}</strong>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => alterarSituacaoUsuario(usuario.id)}
                        >
                          {ativo ? 'Bloquear acesso' : 'Reativar acesso'}
                        </button>
                      </article>
                    )
                  })
              )}
            </div>
          </section>

        ) : pagina === 'usuarios' ? (
          /* GERENCIAR USUARIOS */
          <section className="usuarios">
            <header className="cabecalho">
              <div>
                <p className="subtitulo">GESTÃO DE ACESSOS</p>
                <h1>Gerenciar usuários</h1>

                <p className="descricao">
                  Crie e organize os acessos dos responsáveis pelos cemitérios.
                </p>
              </div>
            </header>

            <div className="cartao">
              <h2>Novo usuário</h2>
              <p>Preencha os dados para criar um novo acesso.</p>

              <form
                className="formulario-usuario"
                onSubmit={cadastrarUsuario}
              >
                <div className="campo-formulario">
                  <label>Nome completo</label>
                  <input
                    type="text"
                    value={nomeCompleto}
                    onChange={e => setNomeCompleto(e.target.value)}
                    placeholder="Digite o nome completo"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label>Nome de usuário</label>
                  <input
                    type="text"
                    value={nomeUsuario}
                    onChange={e => setNomeUsuario(e.target.value)}
                    placeholder="Crie um nome de usuário"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label>Senha</label>
                  <input
                    type="password"
                    value={senha}
                    onChange={e => setSenha(e.target.value)}
                    placeholder="Crie uma senha"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label>Cemitério autorizado</label>

                  <select
                    value={cemiterioId}
                    onChange={e => setCemiterioId(e.target.value)}
                    required
                  >
                    <option value="">Selecione um cemitério</option>

                    {cemiterios
                      .filter(c => c.situacao === 'ativo')
                      .map(c => (
                        <option key={c.id} value={c.id}>
                          {c.nome} - {c.cidade}/{c.estado}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="campo-formulario">
                  <label>Tipo de acesso</label>

                  <select
                    value={tipoAcesso}
                    onChange={e =>
                      setTipoAcesso(
                        e.target.value as 'responsavel' | 'funcionario'
                      )
                    }
                  >
                    <option value="responsavel">
                      Responsável pelo cemitério
                    </option>

                    <option value="funcionario">
                      Funcionário autorizado
                    </option>
                  </select>
                </div>

                <button type="submit">Criar usuário</button>
              </form>
            </div>

            <div className="cartao">
              <h2>Usuários cadastrados</h2>
              <p>Total de acessos criados: {totalUsuarios}</p>

              {usuarios.length === 0 ? (
                <p>Nenhum usuário cadastrado ainda.</p>
              ) : (
                usuarios.map(usuario => {
                  const cemiterio = cemiterios.find(
                    c => c.id === usuario.cemiterioId
                  )

                  return (
                    <article className="etapa" key={usuario.id}>
                      <div>
                        <strong>{usuario.nomeCompleto}</strong>

                        <p>Usuário: {usuario.nomeUsuario}</p>

                        <p>
                          Cemitério:{' '}
                          {cemiterio
                            ? `${cemiterio.nome} - ${cemiterio.cidade}/${cemiterio.estado}`
                            : 'Não encontrado'}
                        </p>

                        <p>
                          Acesso:{' '}
                          {usuario.tipoAcesso === 'responsavel'
                            ? 'Responsável'
                            : 'Funcionário'}
                        </p>

                        <p>
                          Situação:{' '}
                          {(usuario.situacao ?? 'ativo') === 'ativo'
                            ? 'Ativo'
                            : 'Bloqueado'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => excluirUsuario(usuario.id)}
                      >
                        Excluir
                      </button>
                    </article>
                  )
                })
              )}
            </div>
          </section>

        ) : pagina === 'cemiterios' ? (
          /* GERENCIAR CEMITERIOS */
          <section className="cemiterios">
            <header className="cabecalho">
              <div>
                <p className="subtitulo">GESTÃO DE UNIDADES</p>
                <h1>Gerenciar cemitérios</h1>

                <p className="descricao">
                  Cadastre e organize os cemitérios de cada cidade.
                </p>
              </div>
            </header>

            <div className="cartao">
              <h2>Novo cemitério</h2>
              <p>Preencha os dados para cadastrar um cemitério.</p>

              <form
                className="formulario-usuario"
                onSubmit={cadastrarCemiterio}
              >
                <div className="campo-formulario">
                  <label>Nome do cemitério</label>
                  <input
                    type="text"
                    value={nome}
                    onChange={e => setNome(e.target.value)}
                    placeholder="Digite o nome do cemitério"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label>Cidade</label>
                  <input
                    type="text"
                    value={cidade}
                    onChange={e => setCidade(e.target.value)}
                    placeholder="Digite a cidade"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label>Estado</label>
                  <input
                    type="text"
                    value={estado}
                    onChange={e => setEstado(e.target.value)}
                    placeholder="Ex: SP"
                    maxLength={2}
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label>Situação do sistema</label>

                  <select
                    value={situacao}
                    onChange={e =>
                      setSituacao(e.target.value as 'ativo' | 'inativo')
                    }
                  >
                    <option value="ativo">Ativo</option>
                    <option value="inativo">Inativo</option>
                  </select>
                </div>

                <button type="submit">Cadastrar cemitério</button>
              </form>
            </div>

            <div className="cartao">
              <h2>Cemitérios cadastrados</h2>
              <p>Total de unidades: {totalCemiterios}</p>

              {cemiterios.length === 0 ? (
                <p>Nenhum cemitério cadastrado ainda.</p>
              ) : (
                cemiterios.map(c => (
                  <article className="etapa" key={c.id}>
                    <div>
                      <strong>{c.nome}</strong>

                      <p>{c.cidade}/{c.estado}</p>

                      <p>
                        Situação: {c.situacao === 'ativo' ? 'Ativo' : 'Inativo'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => alterarSituacao(c.id)}
                    >
                      {c.situacao === 'ativo' ? 'Desativar' : 'Ativar'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCemiterioSelecionado(c.id)
                        setPagina('detalhes')
                        setMensagem('')
                      }}
                    >
                      Ver detalhes
                    </button>

                    <button
                      type="button"
                      onClick={() => excluirCemiterio(c.id)}
                    >
                      Excluir
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>

        ) : pagina === 'detalhes' ? (
          /* DETALHES DO CEMITERIO */
          <section className="cemiterios">
            {(() => {
              const cemiterio = cemiterios.find(
                c => c.id === cemiterioSelecionado
              )

              if (!cemiterio) {
                return (
                  <div className="cartao">
                    <h2>Cemitério não encontrado</h2>

                    <button
                      type="button"
                      onClick={() => setPagina('cemiterios')}
                    >
                      Voltar para cemitérios
                    </button>
                  </div>
                )
              }

              const usuariosVinculados = usuarios.filter(
                u => u.cemiterioId === cemiterio.id
              )

              return (
                <>
                  <header className="cabecalho">
                    <div>
                      <p className="subtitulo">GESTÃO DE UNIDADES</p>
                      <h1>{cemiterio.nome}</h1>

                      <p className="descricao">
                        {cemiterio.cidade}/{cemiterio.estado}
                      </p>
                    </div>
                  </header>

                  <div className="cartao">
                    <h2>Informações do cemitério</h2>

                    <p>
                      <strong>Cidade:</strong> {cemiterio.cidade}
                    </p>

                    <p>
                      <strong>Estado:</strong> {cemiterio.estado}
                    </p>

                    <p>
                      <strong>Situação:</strong>{' '}
                      {cemiterio.situacao === 'ativo' ? 'Ativo' : 'Inativo'}
                    </p>

                    <p>
                      <strong>Usuários vinculados:</strong>{' '}
                      {usuariosVinculados.length}
                    </p>
                  </div>

                  <div className="cartao">
                    <h2>Usuários autorizados</h2>

                    {usuariosVinculados.length === 0 ? (
                      <p>Nenhum usuário vinculado a este cemitério.</p>
                    ) : (
                      usuariosVinculados.map(usuario => (
                        <article className="etapa" key={usuario.id}>
                          <div>
                            <strong>{usuario.nomeCompleto}</strong>

                            <p>Login: {usuario.nomeUsuario}</p>

                            <p>
                              Tipo de acesso:{' '}
                              {usuario.tipoAcesso === 'responsavel'
                                ? 'Responsável'
                                : 'Funcionário'}
                            </p>
                          </div>
                        </article>
                      ))
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setPagina('cemiterios')}
                  >
                    Voltar para cemitérios
                  </button>
                </>
              )
            })()}
          </section>

        ) : pagina === 'responsaveis' ? (
          /* RESPONSAVEIS */
          <section>
            <header className="cabecalho">
              <div>
                <p className="subtitulo">GESTÃO DE ACESSOS</p>
                <h1>Responsáveis</h1>

                <p className="descricao">
                  Consulte os responsáveis e funcionários cadastrados.
                </p>
              </div>
            </header>

            <div className="cartao">
              <h2>Responsáveis cadastrados</h2>

              {usuarios.filter(u => u.tipoAcesso === 'responsavel').length === 0 ? (
                <p>Nenhum responsável cadastrado.</p>
              ) : (
                usuarios
                  .filter(u => u.tipoAcesso === 'responsavel')
                  .map(u => (
                    <article className="etapa" key={u.id}>
                      <div>
                        <strong>{u.nomeCompleto}</strong>
                        <p>Usuário: {u.nomeUsuario}</p>
                      </div>
                    </article>
                  ))
              )}
            </div>
          </section>

        ) : pagina === 'aprovacoes' ? (
          /* APROVACOES */
          <section>
            <header className="cabecalho">
              <div>
                <p className="subtitulo">GESTÃO DE SOLICITAÇÕES</p>
                <h1>Aprovações</h1>

                <p className="descricao">
                  Área destinada às futuras solicitações de acesso.
                </p>
              </div>
            </header>

            <div className="cartao">
              <h2>Nenhuma solicitação pendente</h2>
              <p>
                A área de aprovações será implementada em uma próxima etapa.
              </p>
            </div>
          </section>

        ) : (
          /* PAGINA INICIAL */
          <>
            <header className="cabecalho">
              <div>
                <p className="subtitulo">GESTÃO DO SISTEMA</p>

                <h1>
                  {cemiterioAtual
                    ? cemiterioAtual.nome
                    : 'Painel administrativo'}
                </h1>

                <p className="descricao">
                  {cemiterioAtual
                    ? `${cemiterioAtual.cidade}/${cemiterioAtual.estado} · Painel da unidade selecionada`
                    : 'Bem-vindo! Acompanhe a gestão do Memorial Map.'}
                </p>
              </div>

              <div className="status">
                <span className="status-bolinha"></span>
                Sistema em desenvolvimento
              </div>
            </header>

            {/* SELETOR DE CEMITERIO */}
            <section className="cartao selecao-cemiterio">
              <h2>Unidade selecionada</h2>

              <p>
                Escolha o cemitério que deseja visualizar no painel.
              </p>

              <div className="campo-formulario">
                <label>Cemitério</label>

                <select
                  value={cemiterioSelecionado ?? ''}
                  onChange={e => {
                    setCemiterioSelecionado(
                      e.target.value ? Number(e.target.value) : null
                    )
                  }}
                >
                  <option value="">Selecione um cemitério</option>

                  {cemiterios.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.nome} - {c.cidade}/{c.estado}
                    </option>
                  ))}
                </select>
              </div>

              {cemiterioAtual && (
                <div className="cemiterio-atual">
                  <strong>Cemitério atual:</strong>

                  <p>
                    {cemiterioAtual.nome} - {cemiterioAtual.cidade}/{cemiterioAtual.estado}
                  </p>

                  <p>
                    Situação:{' '}
                    {cemiterioAtual.situacao === 'ativo' ? 'Ativo' : 'Inativo'}
                  </p>
                </div>
              )}
            </section>

            <section className="boas-vindas">
              <div>
                <p className="boas-vindas-label">MEMORIAL MAP</p>

                <h2>
                  Organizando memórias,
                  <br />
                  conectando histórias.
                </h2>

                <p>
                  {cemiterioAtual
                    ? `Gerencie os acessos e acompanhe os usuários do cemitério ${cemiterioAtual.nome}.`
                    : 'Selecione um cemitério acima para visualizar os dados da unidade.'}
                </p>
              </div>

              <div className="boas-vindas-icone">🕊️</div>
            </section>

            {/* INDICADORES DA UNIDADE */}
            <section className="resumo">
              <div className="secao-cabecalho">
                <div>
                  <h2>Visão geral</h2>

                  <p>
                    {cemiterioAtual
                      ? `Resumo administrativo de ${cemiterioAtual.nome}`
                      : 'Selecione uma unidade para consultar seus indicadores'}
                  </p>
                </div>
              </div>

              <div className="cartoes">
                <article className="cartao">
                  <div className="cartao-topo">
                    <span className="cartao-icone azul">⚰</span>
                    <span className="cartao-legenda">UNIDADE</span>
                  </div>

                  <p className="cartao-numero">
                    {cemiterioAtual ? '1' : '0'}
                  </p>

                  <h3>Cemitério selecionado</h3>

                  <p className="cartao-descricao">
                    {cemiterioAtual
                      ? cemiterioAtual.nome
                      : 'Nenhuma unidade selecionada'}
                  </p>
                </article>

                <article className="cartao">
                  <div className="cartao-topo">
                    <span className="cartao-icone dourado">♙</span>
                    <span className="cartao-legenda">ACESSOS</span>
                  </div>

                  <p className="cartao-numero">
                    {cemiterioAtual ? totalUsuariosCemiterio : '—'}
                  </p>

                  <h3>Usuários cadastrados</h3>

                  <p className="cartao-descricao">
                    Usuários vinculados a esta unidade
                  </p>
                </article>

                <article className="cartao">
                  <div className="cartao-topo">
                    <span className="cartao-icone azul">♙</span>
                    <span className="cartao-legenda">RESPONSÁVEIS</span>
                  </div>

                  <p className="cartao-numero">
                    {cemiterioAtual ? totalResponsaveisCemiterio : '—'}
                  </p>

                  <h3>Responsáveis</h3>

                  <p className="cartao-descricao">
                    Responsáveis vinculados ao cemitério
                  </p>
                </article>

                <article className="cartao">
                  <div className="cartao-topo">
                    <span className="cartao-icone laranja">♙</span>
                    <span className="cartao-legenda">EQUIPE</span>
                  </div>

                  <p className="cartao-numero">
                    {cemiterioAtual ? totalFuncionariosCemiterio : '—'}
                  </p>

                  <h3>Funcionários</h3>

                  <p className="cartao-descricao">
                    Funcionários autorizados nesta unidade
                  </p>
                </article>
              </div>
            </section>

            {/* PROXIMAS ETAPAS */}
            <section className="atividade">
              <div>
                <h2>Próximas etapas</h2>
                <p>O que vamos preparar no painel</p>
              </div>

              <div className="etapa">
                <span>1</span>

                <div>
                  <strong>Gestão de cemitérios</strong>
                  <p>
                    Consultar e organizar os cemitérios cadastrados.
                  </p>
                </div>

                <span className="etapa-status">Em desenvolvimento</span>
              </div>

              <div className="etapa">
                <span>2</span>

                <div>
                  <strong>Cadastro de responsáveis</strong>
                  <p>
                    Identificar quem solicita acesso administrativo.
                  </p>
                </div>

                <span className="etapa-status">Em desenvolvimento</span>
              </div>

              <div className="etapa">
                <span>3</span>

                <div>
                  <strong>Aprovação manual</strong>
                  <p>
                    Permitir que o administrador analise cada solicitação.
                  </p>
                </div>

                <span className="etapa-status">Em desenvolvimento</span>
              </div>
            </section>

            <footer className="rodape">
              Memorial Map © 2026 · Painel administrativo
            </footer>
          </>
        )}
      </main>
    </div>
  )
}

export default App
