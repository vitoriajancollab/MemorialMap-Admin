
import { useState, useEffect, type FormEvent } from 'react'
import './App.css'

type StatusCemiterio = 'ativo' | 'inativo' | 'interditado'
type NaturezaJuridica = 'Pública' | 'Privada' | 'Filantrópica' | 'Mista'
type TipoAdministracao = 'Municipal' | 'Estadual' | 'Federal' | 'Privada' | 'Concessionada'
type PeriodicidadeTaxa = 'Mensal' | 'Semestral' | 'Anual'

type Usuario = {
  id: number
  nomeCompleto: string
  nomeUsuario: string
  senha: string
  cemiterioId: number
  tipoAcesso: 'responsavel' | 'funcionario'
  situacao?: 'ativo' | 'bloqueado'
  perfil: PerfilAcesso
}

type Responsavel = {
  id: number
  nomeCompleto: string
  telefone: string
  email: string
  cemiterioId: number
  situacao: 'ativo' | 'inativo'
}
type Permissao =
  | 'dashboard.visualizar'
  | 'cemiterios.visualizar'
  | 'cemiterios.cadastrar'
  | 'cemiterios.editar'
  | 'cemiterios.excluir'
  | 'usuarios.visualizar'
  | 'usuarios.cadastrar'
  | 'usuarios.editar'
  | 'usuarios.bloquear'
  | 'usuarios.excluir'
  | 'perfis.visualizar'
  | 'perfis.gerenciar'
  | 'aprovacoes.visualizar'
  | 'aprovacoes.gerenciar'
  | 'relatorios.visualizar'
  | 'relatorios.emitir'
  | 'configuracoes.visualizar'
  | 'configuracoes.editar'

type Perfil = {
  id: number
  nome: string
  descricao: string
  tipo: 'predefinido' | 'personalizado'
  permissoes: Permissao[]
}

type PerfilAcesso =
  | 'gestor'
  | 'secretario'
  | 'ti'
  | 'funcionario'

type Cemiterio = {
  id: number
  nome_fantasia: string
  nome_oficial: string
  natureza_juridica: NaturezaJuridica
  cnpj: string
  insc_municipal: string
  cep: string
  endereco: string
  numero: string
  cidade: string
  uf: string
  dth_inauguracao: string
  prazo_minimo_exumacao_adulto_meses: number
  prazo_minimo_exumacao_infantil_meses: number
  permite_sepultamento_gaveta: boolean
  permite_cremacao: boolean
  tipo_administracao: TipoAdministracao
  cobra_taxa_manutencao: boolean
  periodicidade_taxa: PeriodicidadeTaxa | null
  dia_vencimento_padrao: number | null
  status: StatusCemiterio
  id_tipologia: number

  // Campos antigos mantidos para compatibilidade
  nome: string
  estado: string
  situacao: 'ativo' | 'inativo' | 'interditado'
}

type Falecido = {
  id: number
  nome: string
  dataNascimento: string
  dataFalecimento: string
  naturalidade: string
  quadra: string
  lote: string
  jazigoId: number | null
  descricao: string
  fotografia: string | null
}

type Jazigo = {
  id: number
  cemiterioId: number
  quadra: string
  lote: string
  capacidade: number
}



// Converte cadastros antigos para o formato atual
function normalizarCemiterio(dado: any): Cemiterio {
  const status: StatusCemiterio =
    dado.status === 'interditado' || dado.status === 'inativo'
      ? dado.status
      : dado.situacao === 'inativo'
        ? 'inativo'
        : 'ativo'

  return {
    id: dado.id,
    nome_fantasia: dado.nome_fantasia ?? dado.nome ?? '',
    nome_oficial: dado.nome_oficial ?? dado.nome_fantasia ?? dado.nome ?? '',
    natureza_juridica: dado.natureza_juridica ?? 'Privada',
    cnpj: dado.cnpj ?? '',
    insc_municipal: dado.insc_municipal ?? '',
    cep: dado.cep ?? '',
    endereco: dado.endereco ?? '',
    numero: dado.numero ?? '',
    cidade: dado.cidade ?? '',
    uf: dado.uf ?? dado.estado ?? '',
    dth_inauguracao: dado.dth_inauguracao ?? '',
    prazo_minimo_exumacao_adulto_meses: dado.prazo_minimo_exumacao_adulto_meses ?? 0,
    prazo_minimo_exumacao_infantil_meses: dado.prazo_minimo_exumacao_infantil_meses ?? 0,
    permite_sepultamento_gaveta: dado.permite_sepultamento_gaveta ?? false,
    permite_cremacao: dado.permite_cremacao ?? false,
    tipo_administracao: dado.tipo_administracao ?? 'Privada',
    cobra_taxa_manutencao: dado.cobra_taxa_manutencao ?? false,
    periodicidade_taxa: dado.periodicidade_taxa ?? null,
    dia_vencimento_padrao: dado.dia_vencimento_padrao ?? null,
    status,
    id_tipologia: dado.id_tipologia ?? 1,
    nome: dado.nome ?? dado.nome_fantasia ?? '',
    estado: dado.estado ?? dado.uf ?? '',
    situacao: status === 'ativo' ? 'ativo' : 'inativo'
  }
}

function App() {
  const [logado, setLogado] = useState(false)
  const [pagina, setPagina] = useState('inicio')
  const [menuAberto, setMenuAberto] = useState<string | null>(null)
  const [cemiterioSelecionado, setCemiterioSelecionado] = useState<number | null>(() => {
    const salvo = localStorage.getItem('cemiterioSelecionado')
    return salvo ? Number(salvo) : null
  })

  const [cemiterios, setCemiterios] = useState<Cemiterio[]>(() => {
    try {
      const dados = localStorage.getItem('cemiterios')
      return dados ? JSON.parse(dados).map(normalizarCemiterio) : []
    } catch {
      return []
    }
  })

  // IDENTIFICAÇÃO
  const [nomeFantasia, setNomeFantasia] = useState('')
  const [nomeOficial, setNomeOficial] = useState('')
  const [naturezaJuridica, setNaturezaJuridica] =
    useState<NaturezaJuridica>('Privada')
  const [cnpj, setCnpj] = useState('')
  const [inscMunicipal, setInscMunicipal] = useState('')

  // LOCALIZAÇÃO
  const [cep, setCep] = useState('')
  const [endereco, setEndereco] = useState('')
  const [numero, setNumero] = useState('')
  const [cidade, setCidade] = useState('')
  const [estado, setEstado] = useState('')

  // INFORMAÇÕES OPERACIONAIS
  const [dataInauguracao, setDataInauguracao] = useState('')
  const [prazoAdulto, setPrazoAdulto] = useState('0')
  const [prazoInfantil, setPrazoInfantil] = useState('0')
  const [permiteGaveta, setPermiteGaveta] = useState(false)
  const [permiteCremacao, setPermiteCremacao] = useState(false)

  // ADMINISTRAÇÃO E TAXAS
  const [tipoAdministracao, setTipoAdministracao] =
    useState<TipoAdministracao>('Privada')
  const [cobraTaxa, setCobraTaxa] = useState(false)
  const [periodicidadeTaxa, setPeriodicidadeTaxa] =
    useState<PeriodicidadeTaxa | null>(null)
  const [diaVencimento, setDiaVencimento] = useState('')

  // SITUAÇÃO E TIPOLOGIA
  const [statusCemiterio, setStatusCemiterio] =
    useState<StatusCemiterio>('ativo')
  const [idTipologia, setIdTipologia] = useState('1')

  // USUÁRIOS
  const [usuarios, setUsuarios] = useState<Usuario[]>(() => {
    try {
      const dados = localStorage.getItem('usuarios')
      return dados ? JSON.parse(dados) : []
    } catch {
      return []
    }
  })

  // RESPONSÁVEIS
  const [responsaveis, setResponsaveis] = useState<Responsavel[]>(() => {
    try {
      const dados = localStorage.getItem('responsaveis')
      return dados ? JSON.parse(dados) : []
    } catch {
      return []
    }
  })

  const [responsavelEditando, setResponsavelEditando] = useState<number | null>(null)
  const [nomeResponsavel, setNomeResponsavel] = useState('')
  const [telefoneResponsavel, setTelefoneResponsavel] = useState('')
  const [emailResponsavel, setEmailResponsavel] = useState('')
  const [cemiterioResponsavel, setCemiterioResponsavel] = useState<number | ''>('')

  const [nomeCompleto, setNomeCompleto] = useState('')
  const [nomeUsuario, setNomeUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [cemiterioId, setCemiterioId] = useState('')
  const [tipoAcesso, setTipoAcesso] = useState<'responsavel' | 'funcionario'>('responsavel')

  const [mensagem, setMensagem] = useState('')
  const [pesquisaAcesso, setPesquisaAcesso] = useState('')
  const [pesquisaResponsavel, setPesquisaResponsavel] = useState('')

  //PERFIL DO USUARIO
  const [perfil, setPerfil] = useState<PerfilAcesso>('secretario')

  //CADASTRAR DO FALECIDOS
  const [dataNascimento, setDataNascimento] = useState('')
  const [dataFalecimento, setDataFalecimento] = useState('')
  const [nome, setNome] = useState('')
  const [naturalidade, setNaturalidade] = useState('')
  const [quadra, setQuadra] = useState('')
  const [lote, setLote] = useState('')
  const [jazigoId, setJazigoId] = useState<number | null>(null)
  const [descricao, setDescricao] = useState('')
  const [fotografia, setFotografia] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [falecidos, setFalecidos] = useState<Falecido[]>(() => {
    try {
      const dados = localStorage.getItem('falecidos')
      return dados ? JSON.parse(dados) : []
    } catch {
      return []
    }
  })
  const [jazigos, setJazigos] = useState<Jazigo[]>(() => {
    try {
      const dados = localStorage.getItem('jazigos')
      return dados ? JSON.parse(dados) : []
    } catch {
      return []
    }
  })

  const [mostrarJazigos, setMostrarJazigos] = useState(true)
  const [quadraJazigo, setQuadraJazigo] = useState('')
  const [loteJazigo, setLoteJazigo] = useState('')
  const [capacidadeJazigo, setCapacidadeJazigo] = useState('')
  const [mensagemSucesso, setMensagemSucesso] = useState('')
  const [abaFalecidos, setAbaFalecidos] = useState<'cadastro' | 'lista'>('cadastro')

  async function cadastrarFalecido() {

    if (!nome.trim()) {
      setMensagemSucesso('Digite o nome completo do falecido.')
      return
    }

    if (jazigoId !== null) {
      const jazigoSelecionado = jazigos.find(
        j => j.id === jazigoId
      )

      if (!jazigoSelecionado) {
        setMensagemSucesso('Jazigo não encontrado.')
        return
      }

      const ocupacao = falecidos.filter(
        f => f.jazigoId === jazigoId
      ).length

      if (ocupacao >= jazigoSelecionado.capacidade) {
        setMensagemSucesso('Este jazigo atingiu sua capacidade máxima.')
        return
      }
    }
    let fotografiaBase64: string | null = null
    if (fotografia) {
      fotografiaBase64 = await converterImagemParaBase64(fotografia)
    }

    const novoFalecido: Falecido = {
      id: Date.now(),
      nome,
      dataNascimento,
      dataFalecimento,
      naturalidade,
      quadra,
      lote,
      jazigoId,
      descricao,
      fotografia: fotografiaBase64
    }

    const listaAtualizada = [...falecidos, novoFalecido]
    setFalecidos(listaAtualizada)
    localStorage.setItem('falecidos', JSON.stringify(listaAtualizada))
    setMensagemSucesso('Falecido cadastrado com sucesso!')

    setNome('')
    setDataNascimento('')
    setDataFalecimento('')
    setNaturalidade('')
    setQuadra('')
    setLote('')
    setDescricao('')
    setFotografia(null)
    setImagePreview(null)
    setJazigoId(null)

  }

  function cadastrarJazigo() {

    if (cemiterioSelecionado === null) {
      setMensagemSucesso('Selecione um cemitério.')
      return
    }

    if (!quadraJazigo.trim() || !loteJazigo.trim() || !capacidadeJazigo ||
      Number(capacidadeJazigo) < 1
    ) {
      setMensagemSucesso('Preencha a quadra, o lote e uma capacidade válida.')
      return
    }

    const novoJazigo: Jazigo = {
      id: Date.now(),
      cemiterioId: cemiterioSelecionado,
      quadra: quadraJazigo,
      lote: loteJazigo,
      capacidade: Number(capacidadeJazigo)
    }

    setJazigos([...jazigos, novoJazigo])
    setQuadraJazigo('')
    setLoteJazigo('')
    setCapacidadeJazigo('')
    setMensagemSucesso('Jazigo cadastrado com sucesso!')
  }



  function converterImagemParaBase64(arquivo: File): Promise<string> {
    return new Promise((resolve, reject) => {

      const leitor = new FileReader()

      leitor.onload = () => {
        resolve(leitor.result as string)
      }

      leitor.onerror = () => {
        reject(new Error('Não foi possível ler a fotografia.'))
      }

      leitor.readAsDataURL(arquivo)
    })
  }

  useEffect(() => {
    if (!fotografia) {
      setImagePreview(null)
      return
    }

    const url = URL.createObjectURL(fotografia)
    setImagePreview(url)

    return () => {
      URL.revokeObjectURL(url)
    }
  }, [fotografia])

  // SALVAR DADOS
  useEffect(() => {
    localStorage.setItem('cemiterios', JSON.stringify(cemiterios))
  }, [cemiterios])

  useEffect(() => {
    localStorage.setItem('usuarios', JSON.stringify(usuarios))
  }, [usuarios])

  useEffect(() => {
    localStorage.setItem('responsaveis', JSON.stringify(responsaveis))
  }, [responsaveis])

  useEffect(() => {
    localStorage.setItem('jazigos', JSON.stringify(jazigos))
  }, [jazigos])


  useEffect(() => {
    if (cemiterioSelecionado !== null) {
      localStorage.setItem('cemiterioSelecionado', String(cemiterioSelecionado))
    } else {
      localStorage.removeItem('cemiterioSelecionado')
    }
  }, [cemiterioSelecionado])

  // CADASTRAR CEMITÉRIO
  function cadastrarCemiterio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const nomeLimpo = nomeFantasia.trim()
    const cidadeLimpa = cidade.trim()
    const estadoLimpo = estado.trim().toUpperCase()

    if (!nomeLimpo || !cidadeLimpa || !estadoLimpo) {
      setMensagem('Preencha o nome fantasia, a cidade e o estado.')
      return
    }

    if (cobraTaxa && (!periodicidadeTaxa || !diaVencimento)) {
      setMensagem('Informe a periodicidade e o dia de vencimento da taxa.')
      return
    }

    const existe = cemiterios.some(
      c =>
        c.nome_fantasia.toLowerCase() === nomeLimpo.toLowerCase() &&
        c.cidade.toLowerCase() === cidadeLimpa.toLowerCase() &&
        c.uf.toLowerCase() === estadoLimpo.toLowerCase()
    )

    if (existe) {
      setMensagem('Este cemitério já está cadastrado nesta cidade.')
      return
    }

    const novoCemiterio: Cemiterio = {
      id: Date.now(),

      nome_fantasia: nomeLimpo,
      nome_oficial: nomeOficial.trim(),
      natureza_juridica: naturezaJuridica,
      cnpj: cnpj.trim(),
      insc_municipal: inscMunicipal.trim(),

      cep: cep.trim(),
      endereco: endereco.trim(),
      numero: numero.trim(),
      cidade: cidadeLimpa,
      uf: estadoLimpo,

      dth_inauguracao: dataInauguracao,
      prazo_minimo_exumacao_adulto_meses: Number(prazoAdulto),
      prazo_minimo_exumacao_infantil_meses: Number(prazoInfantil),
      permite_sepultamento_gaveta: permiteGaveta,
      permite_cremacao: permiteCremacao,

      tipo_administracao: tipoAdministracao,
      cobra_taxa_manutencao: cobraTaxa,
      periodicidade_taxa: cobraTaxa ? periodicidadeTaxa : null,
      dia_vencimento_padrao: cobraTaxa ? Number(diaVencimento) : null,

      status: statusCemiterio,
      id_tipologia: Number(idTipologia),

      // Compatibilidade com as telas antigas
      nome: nomeLimpo,
      estado: estadoLimpo,
      situacao: statusCemiterio === 'ativo' ? 'ativo' : 'inativo'
    }

    setCemiterios(prev => [...prev, novoCemiterio])

    // LIMPAR FORMULÁRIO
    setNomeFantasia('')
    setNomeOficial('')
    setNaturezaJuridica('Privada')
    setCnpj('')
    setInscMunicipal('')
    setCep('')
    setEndereco('')
    setNumero('')
    setCidade('')
    setEstado('')
    setDataInauguracao('')
    setPrazoAdulto('0')
    setPrazoInfantil('0')
    setPermiteGaveta(false)
    setPermiteCremacao(false)
    setTipoAdministracao('Privada')
    setCobraTaxa(false)
    setPeriodicidadeTaxa(null)
    setDiaVencimento('')
    setStatusCemiterio('ativo')
    setIdTipologia('1')

    setMensagem('Cemitério cadastrado com sucesso!')
  }

  function cadastrarResponsavel() {

    if (!nomeResponsavel.trim()) {
      alert('Digite o nome completo do responsável.')
      return
    }

    if (!cemiterioResponsavel) {
      alert('Selecione um cemitério.')
      return
    }

    let listaAtualizada: Responsavel[]

    if (responsavelEditando !== null) {

      listaAtualizada = responsaveis.map(r =>
        r.id === responsavelEditando
          ? {
            ...r,
            nomeCompleto: nomeResponsavel,
            telefone: telefoneResponsavel,
            email: emailResponsavel,
            cemiterioId: cemiterioResponsavel
          }
          : r
      )

    } else {

      const novoResponsavel: Responsavel = {
        id: Date.now(),
        nomeCompleto: nomeResponsavel,
        telefone: telefoneResponsavel,
        email: emailResponsavel,
        cemiterioId: cemiterioResponsavel,
        situacao: 'ativo'
      }

      listaAtualizada = [...responsaveis, novoResponsavel]
    }

    setResponsaveis(listaAtualizada)
    localStorage.setItem('responsaveis', JSON.stringify(listaAtualizada))

    setResponsavelEditando(null)
    setNomeResponsavel('')
    setTelefoneResponsavel('')
    setEmailResponsavel('')
    setCemiterioResponsavel('')
  }

  function editarResponsavel(r: Responsavel) {
    setResponsavelEditando(r.id)

    setNomeResponsavel(r.nomeCompleto)
    setTelefoneResponsavel(r.telefone)
    setEmailResponsavel(r.email)
    setCemiterioResponsavel(r.cemiterioId)
  }

  function excluirResponsavel(id: number) {
    const confirmar = window.confirm('Tem certeza de que deseja excluir este responsável?')

    if (!confirmar) return

    const listaAtualizada = responsaveis.filter(
      r => r.id !== id
    )

    setResponsaveis(listaAtualizada)

    localStorage.setItem(
      'responsaveis',
      JSON.stringify(listaAtualizada)
    )
  }
  // ALTERAR SITUAÇÃO DO CEMITÉRIO
  function alterarSituacao(id: number) {
    setCemiterios(prev =>
      prev.map(c => {
        if (c.id !== id) return c

        const situacaoAtual = c.status ?? (c.situacao === 'ativo' ? 'ativo' : 'inativo')
        const novaSituacao: StatusCemiterio =
          situacaoAtual === 'ativo' ? 'inativo' : 'ativo'

        return {
          ...c,
          status: novaSituacao,
          situacao: novaSituacao === 'ativo' ? 'ativo' : 'inativo'
        }
      })
    )

    setMensagem('Situação do cemitério alterada!')
  }

  // EXCLUIR CEMITÉRIO
  function excluirCemiterio(id: number) {
    const confirmar = window.confirm(
      'Deseja realmente excluir este cemitério? Os usuários vinculados também serão removidos.'
    )

    if (!confirmar) return

    setCemiterios(prev => prev.filter(c => c.id !== id))
    setUsuarios(prev => prev.filter(u => u.cemiterioId !== id))

    if (cemiterioSelecionado === id) {
      setCemiterioSelecionado(null)
    }

    setMensagem('Cemitério excluído com sucesso!')
  }

  // CADASTRAR USUÁRIO
  function cadastrarUsuario(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const nomeLimpo = nomeCompleto.trim()
    const usuarioLimpo = nomeUsuario.trim()

    if (!nomeLimpo || !usuarioLimpo || !senha || !cemiterioId) {
      setMensagem('Preencha todos os campos do usuário.')
      return
    }

    const usuarioExiste = usuarios.some(
      u => u.nomeUsuario.toLowerCase() === usuarioLimpo.toLowerCase()
    )

    if (usuarioExiste) {
      setMensagem('Este nome de usuário já está cadastrado.')
      return
    }

    const cemiterioDoCadastro = cemiterios.find(
      c => c.id === Number(cemiterioId)
    )

    if (!cemiterioDoCadastro || cemiterioDoCadastro.status !== 'ativo') {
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
      perfil,
      situacao: 'ativo'
    }

    setUsuarios(prev => [...prev, novoUsuario])

    setNomeCompleto('')
    setNomeUsuario('')
    setSenha('')
    setCemiterioId('')
    setTipoAcesso('responsavel')
    setPerfil('secretario')
    setMensagem('Usuário cadastrado com sucesso!')
  }

  // EXCLUIR USUÁRIO
  function excluirUsuario(id: number) {
    const confirmar = window.confirm('Deseja realmente excluir este usuário?')
    if (!confirmar) return

    setUsuarios(prev => prev.filter(u => u.id !== id))
    setMensagem('Usuário excluído com sucesso!')
  }

  // BLOQUEAR OU REATIVAR USUÁRIO
  function alterarSituacaoUsuario(id: number) {
    setUsuarios(prev =>
      prev.map(u =>
        u.id === id
          ? {
            ...u,
            situacao: (u.situacao ?? 'ativo') === 'ativo' ? 'bloqueado' : 'ativo'
          }
          : u
      )
    )

    setMensagem('Situação do acesso alterada com sucesso!')
  }

  // INDICADORES
  const totalCemiterios = cemiterios.length
  const cemiteriosAtivos = cemiterios.filter(c => c.status === 'ativo').length
  const cemiteriosInativos = cemiterios.filter(c => c.status === 'inativo').length
  const cemiteriosInterditados = cemiterios.filter(c => c.status === 'interditado').length

  const totalUsuarios = usuarios.length
  const usuariosAtivos = usuarios.filter(u => (u.situacao ?? 'ativo') === 'ativo').length
  const usuariosBloqueados = usuarios.filter(u => u.situacao === 'bloqueado').length
  const totalResponsaveis = usuarios.filter(u => u.tipoAcesso === 'responsavel').length
  const totalFuncionarios = usuarios.filter(u => u.tipoAcesso === 'funcionario').length

  // CEMITÉRIO SELECIONADO
  const cemiterioAtual = cemiterios.find(c => c.id === cemiterioSelecionado)
  const usuariosDoCemiterio = usuarios.filter(u => u.cemiterioId === cemiterioSelecionado)
  const totalUsuariosCemiterio = usuariosDoCemiterio.length
  const totalResponsaveisCemiterio = usuariosDoCemiterio.filter(u => u.tipoAcesso === 'responsavel').length
  const totalFuncionariosCemiterio = usuariosDoCemiterio.filter(u => u.tipoAcesso === 'funcionario').length

  function nomeStatus(status: StatusCemiterio) {
    return {
      ativo: 'Ativo',
      inativo: 'Inativo',
      interditado: 'Interditado'
    }[status]
  }

  // LOGIN DEMONSTRATIVO
  if (!logado) {
    return (
      <div className="tela-login">
        <div className="login-detalhe login-detalhe-1"></div>
        <div className="login-detalhe login-detalhe-2"></div>

        <div className="cartao-login">
          <div className="login-logo"><span>🕊️</span></div>

          <div className="login-marca">
            <h1>MEMORIAL MAP</h1>
            <p>Painel administrativo</p>
          </div>

          <div className="login-divisor"></div>

          <div className="login-boas-vindas">
            <h2>Bem-vindo!</h2>
            <p>Acesse sua área administrativa e gerencie o sistema.</p>
          </div>

          <form className="form-login">
            <div className="campo-login">
              <label htmlFor="usuario">Usuário</label>
              <div className="login-input">
                <input id="usuario" type="text" placeholder="Digite seu usuário" autoComplete="username" />
              </div>
            </div>

            <div className="campo-login">
              <label htmlFor="senha">Senha</label>
              <div className="login-input">
                <input id="senha" type="password" placeholder="Digite sua senha" autoComplete="current-password" />
              </div>
            </div>

            <button className="botao-login" type="button" onClick={() => setLogado(true)}>
              <span>Entrar no painel</span>
              <span className="login-seta">→</span>
            </button>
          </form>

          <div className="login-rodape">
            <span className="login-rodape-linha"></span>
            <p>MEMORIAL MAP</p>
            <span className="login-rodape-linha"></span>
          </div>

          <p className="login-copyright">© 2026 Memorial Map · Painel administrativo</p>


        </div>
      </div>
    )
  }


  type ItemMenu = {
    id: string
    texto: string
    icone?: string
    submenu?: {
      id: string
      texto: string
      icone?: string
    }[]
  }

  const itensMenu: ItemMenu[] = [
    {
      id: 'inicio',
      texto: 'Início'
    },

    {
      id: 'cadastro',
      texto: 'Cadastro e Controle',
      submenu: [
        { id: 'cemiterios', texto: 'Cemitérios', icone: '♟' },
        { id: 'falecidos', texto: 'Falecidos', icone: '♟' },
        { id: 'jazigos', texto: 'Jazigos', icone: '♥' },
        { id: 'responsaveis', texto: 'Responsáveis', icone: '♟' },
        { id: 'historico', texto: 'Histórico de Sepultamentos', icone: '◷' },
        { id: 'exumacoes', texto: 'Registro de Exumações', icone: '↗' },
        { id: 'transferencias', texto: 'Transferências', icone: '⇄' }
      ]
    },

    //OPERAÇÃO
    {
      id: 'operacional',
      texto: 'Gestão Operacional',
      submenu: [
        { id: 'agendamento', texto: 'Agendamento de Sepultamentos', icone: '▦' },
        { id: 'entrada-saida', texto: 'Controle de Entrada e Saída', icone: '⇄' },
        { id: 'guias', texto: 'Emissão de Guias', icone: '▤' },
        { id: 'autorizacoes', texto: 'Autorizações', icone: '◈' },
        { id: 'manutencao', texto: 'Manutenção dos Jazigos', icone: '⚒' },
        { id: 'servicos', texto: 'Serviços Realizados', icone: '☑' }
      ]
    },

    //FINANCEIRO
    {
      id: 'financeiro',
      texto: 'Gestão Financeira',
      submenu: [
        { id: 'taxas-manutencao', texto: 'Taxas de Manutenção', icone: '◎' },
        { id: 'taxas-sepultamento', texto: 'Taxas de Sepultamento', icone: '◉' },
        { id: 'contratos', texto: 'Contratos', icone: '▤' },
        { id: 'parcelamentos', texto: 'Parcelamentos', icone: '▣' },
        { id: 'recibos', texto: 'Recibos', icone: '▧' },
        { id: 'inadimplencia', texto: 'Inadimplência', icone: '◷' },
        { id: 'fluxo-financeiro', texto: 'Fluxo Financeiro', icone: '▥' }
      ]
    },

    { id: 'aprovacoes', texto: 'Aprovações' },
    { id: 'usuarios', texto: 'Cadastrar usuários' },
    { id: 'monitoramento', texto: 'Monitoramento' },
  ]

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

        <nav className="menu-navegacao">

          {itensMenu.map(item => (
            <div key={item.id}>

              {item.submenu ? (
                <>
                  <a
                    href="#"
                    className="menu-grupo-titulo"
                    onClick={e => {
                      e.preventDefault()
                      setMenuAberto(
                        menuAberto === item.id ? null : item.id
                      )
                    }}
                  >
                    <span>{item.texto}</span>
                    <span className="seta-menu">
                      {menuAberto === item.id ? '⌃' : '⌄'}
                    </span>
                  </a>

                  {menuAberto === item.id && (
                    <div className="submenu">
                      {item.submenu.map(subitem => (
                        <a
                          key={subitem.id}
                          href="#"
                          className={
                            pagina === subitem.id ? 'menu-ativo' : ''
                          }
                          onClick={e => {
                            e.preventDefault()
                            setPagina(subitem.id)
                            setMensagem('')
                          }}
                        >
                          <span className="menu-icone">
                            {subitem.icone}
                          </span>

                          <span>{subitem.texto}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <a
                  href="#"
                  className={`menu-item ${pagina === item.id ? 'ativo' : ''}`}
                  onClick={e => {
                    e.preventDefault()
                    setPagina(item.id)
                    setMensagem('')
                  }}
                >
                  {item.texto}
                </a>
              )}

            </div>
          ))}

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
        {mensagem && <div className="mensagem-sucesso">{mensagem}</div>}

        {/* MONITORAMENTO */}
        {pagina === 'monitoramento' ? (
          <section className="usuarios">
            <header className="cabecalho">
              <div>
                <p className="subtitulo">CONTROLE DO SISTEMA</p>
                <h1>Monitoramento de acessos</h1>
                <p className="descricao">Acompanhe os usuários e gerencie os acessos de cada cemitério.</p>
              </div>
            </header>

            <section className="resumo">
              <div className="cartoes">
                <article className="cartao">
                  <div className="cartao-topo"><span className="cartao-icone azul">♙</span><span className="cartao-legenda">TOTAL</span></div>
                  <p className="cartao-numero">{totalUsuarios}</p>
                  <h3>Usuários cadastrados</h3>
                </article>
                <article className="cartao">
                  <div className="cartao-topo"><span className="cartao-icone azul">✓</span><span className="cartao-legenda">ATIVOS</span></div>
                  <p className="cartao-numero">{usuariosAtivos}</p>
                  <h3>Acessos ativos</h3>
                </article>
                <article className="cartao">
                  <div className="cartao-topo"><span className="cartao-icone laranja">⊘</span><span className="cartao-legenda">BLOQUEADOS</span></div>
                  <p className="cartao-numero">{usuariosBloqueados}</p>
                  <h3>Acessos bloqueados</h3>
                </article>
                <article className="cartao">
                  <div className="cartao-topo"><span className="cartao-icone dourado">⚰</span><span className="cartao-legenda">UNIDADES</span></div>
                  <p className="cartao-numero">{totalCemiterios}</p>
                  <h3>Cemitérios cadastrados</h3>
                </article>
              </div>
            </section>

            <div className="cartao">
              <h2>Resumo dos perfis</h2>
              <p>Responsáveis cadastrados: <strong>{totalResponsaveis}</strong></p>
              <p>Funcionários cadastrados: <strong>{totalFuncionarios}</strong></p>
              <p>Cemitérios ativos: <strong>{cemiteriosAtivos}</strong></p>
              <p>Cemitérios inativos: <strong>{cemiteriosInativos}</strong></p>
              <p>Cemitérios interditados: <strong>{cemiteriosInterditados}</strong></p>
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
                usuarios.filter(usuario => {
                  const c = cemiterios.find(item => item.id === usuario.cemiterioId)
                  const busca = pesquisaAcesso.toLowerCase()
                  return (
                    usuario.nomeCompleto.toLowerCase().includes(busca) ||
                    usuario.nomeUsuario.toLowerCase().includes(busca) ||
                    (c?.nome.toLowerCase().includes(busca) ?? false)
                  )
                }).map(usuario => {
                  const c = cemiterios.find(item => item.id === usuario.cemiterioId)
                  const ativo = (usuario.situacao ?? 'ativo') === 'ativo'

                  return (
                    <article className="etapa" key={usuario.id}>
                      <div>
                        <strong>{usuario.nomeCompleto}</strong>
                        <p>Login: {usuario.nomeUsuario}</p>
                        <p>Cemitério: {c ? `${c.nome} - ${c.cidade}/${c.estado}` : 'Não encontrado'}</p>
                        <p>Perfil: {usuario.tipoAcesso === 'responsavel' ? 'Responsável' : 'Funcionário'}</p>
                        <p>Situação: <strong>{ativo ? 'Ativo' : 'Bloqueado'}</strong></p>
                      </div>
                      <button type="button" onClick={() => alterarSituacaoUsuario(usuario.id)}>
                        {ativo ? 'Bloquear acesso' : 'Reativar acesso'}
                      </button>
                    </article>
                  )
                })
              )}
            </div>
          </section>

        ) : pagina === 'falecidos' ? (
          /* CADASTRO DE FALECIDOS */
          <section className="usuarios">
            <header className="cabecalho">
              <div>
                <p className="subtitulo">CADASTRO E CONTROLE</p>
                <h1>Gerenciar falecidos</h1>
                <p className="descricao">
                  Cadastre, consulte e gerencie os registros de pessoas falecidas.
                </p>
              </div>
            </header>

            <nav className="abas-falecidos">
              <button type="button" className={abaFalecidos === 'cadastro' ? 'aba ativa' : 'aba'} onClick={() => setAbaFalecidos('cadastro')}>
                Cadastrar falecido
              </button>

              <button type="button" className={abaFalecidos === 'lista' ? 'aba ativa' : 'aba'} onClick={() => setAbaFalecidos('lista')}>
                Falecidos cadastrados
              </button>
            </nav>

            {abaFalecidos === 'cadastro' && (
              <div className="cartao">
                <h2>Cadastro de falecidos</h2>
                <form>
                  <div className="campo-formulario">
                    <label>Nome completo</label>
                    <input value={nome} onChange={e => setNome(e.target.value)} placeholder="Digite o nome completo" required />
                  </div>

                  <div className="campo-formulario">
                    <label>Data de Nascimento</label>
                    <input type="date" value={dataNascimento} onChange={e => setDataNascimento(e.target.value)} />
                  </div>

                  <div className="campo-formulario">
                    <label>Data de Falecimento</label>
                    <input type="date" value={dataFalecimento} onChange={e => setDataFalecimento(e.target.value)} />
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="naturalidade">Naturalidade:</label>
                    <input type="text" value={naturalidade} onChange={e => setNaturalidade(e.target.value)} placeholder="Digite uma cidade..." />
                  </div>

                  <div className="campo-formulario">
                    <label>Quadra</label>
                    <input type="text" value={quadra} onChange={e => setQuadra(e.target.value)} placeholder="Ex.: 2" />
                  </div>

                  <div className="campo-formulario">
                    <label>Lote</label>
                    <input type="text" value={lote} onChange={e => setLote(e.target.value)} placeholder="Ex.: A" />
                  </div>

                  <div className="campo-formulario">
                    <label>Jazigo</label>

                    <select
                      value={jazigoId ?? ''}
                      onChange={e => setJazigoId(e.target.value ? Number(e.target.value) : null)}
                    >
                      <option value="">Selecione um jazigo</option>

                      {jazigos
                        .filter(j => j.cemiterioId === cemiterioSelecionado)
                        .map(j => {
                          const ocupacao = falecidos.filter(
                            f => f.jazigoId === j.id
                          ).length

                          const disponiveis = j.capacidade - ocupacao

                          return (
                            <option
                              key={j.id}
                              value={j.id}
                              disabled={disponiveis <= 0}
                            >
                              Quadra {j.quadra} - Lote {j.lote}
                              {' '}({disponiveis} vagas disponíveis)
                            </option>
                          )
                        })}
                    </select>
                  </div>

                  <div className="campo-formulario">
                    <label>Observação:</label>
                    <textarea value={descricao} onChange={e => setDescricao(e.target.value)} rows={4} placeholder="Digite uma informação" />
                  </div>

                  <div className="campo-formulario">
                    <label>Fotografia do falecido</label>

                    <label htmlFor="fotografia-input" className="botao-fotografia">
                      <span>Selecionar fotografia</span>
                    </label>

                    <input id="fotografia-input" type="file" accept="image/*" onChange={e => setFotografia(e.target.files?.[0] ?? null)} className="input-fotografia" />
                    {imagePreview && (<img src={imagePreview} alt="Prévia da fotografia" />)}
                  </div>

                  <button type="button" onClick={() => cadastrarFalecido()} className="botao-cadastrar"> Cadastrar</button>
                </form>
                {mensagemSucesso && (<p className="mensagem-sucesso">{mensagemSucesso} </p>
                )}
              </div>
            )}
            {abaFalecidos === 'lista' && (
              <div className="cartao">
                <h2>Falecidos cadastrados</h2>

                {falecidos.length === 0 ? (
                  <p>Nenhum falecido cadastrado.</p>
                ) : (
                  <div className="lista-falecidos">
                    {falecidos.map(falecido => (

                      <div className="cartao-falecido" key={falecido.id}>
                        {falecido.fotografia && (
                          <img src={falecido.fotografia} alt={`Fotografia de ${falecido.nome}`} />
                        )}

                        <div className="informacoes-falecido">
                          <h3>{falecido.nome || 'Nome não informado'}</h3>
                          <p>
                            Nascimento: {falecido.dataNascimento || 'Não informado'}              </p>

                          <p>
                            Falecimento: {falecido.dataFalecimento || 'Não informado'}              </p>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

        ) : pagina === 'usuarios' ? (
          /* GERENCIAR USUÁRIOS */
          <section className="usuarios">
            <header className="cabecalho">
              <div>
                <p className="subtitulo">GESTÃO DE ACESSOS</p>
                <h1>Gerenciar usuários</h1>
                <p className="descricao">Crie e organize os acessos dos responsáveis pelos cemitérios.</p>

              </div>
            </header>

            <div className="cartao">
              <h2>Novo usuário</h2>
              <p>Preencha os dados para criar um novo acesso.</p>

              <form className="formulario-usuario" onSubmit={cadastrarUsuario}>
                <div className="campo-formulario">
                  <label>Nome completo</label>
                  <input value={nomeCompleto} onChange={e => setNomeCompleto(e.target.value)} placeholder="Digite o nome completo" required />
                </div>

                <div className="campo-formulario">
                  <label>Nome de usuário</label>
                  <input value={nomeUsuario} onChange={e => setNomeUsuario(e.target.value)} placeholder="Crie um nome de usuário" required />
                </div>

                <div className="campo-formulario">
                  <label>Senha</label>
                  <input type="password" value={senha} onChange={e => setSenha(e.target.value)} placeholder="Crie uma senha" required />
                </div>

                <div className="campo-formulario">
                  <label>Cemitério autorizado</label>
                  <select value={cemiterioId} onChange={e => setCemiterioId(e.target.value)} required>
                    <option value="">Selecione um cemitério</option>
                    {cemiterios.filter(c => c.status === 'ativo').map(c => (
                      <option key={c.id} value={c.id}>{c.nome} - {c.cidade}/{c.estado}</option>
                    ))}
                  </select>
                </div>

                <div className="campo-formulario">
                  <label>Tipo de acesso</label>
                  <select value={tipoAcesso} onChange={e => setTipoAcesso(e.target.value as 'responsavel' | 'funcionario')}>
                    <option value="responsavel">Responsável pelo cemitério</option>
                    <option value="funcionario">Funcionário autorizado</option>
                  </select>
                </div>

                <div className="campo-formulario">
                  <label>Perfil de acesso</label>
                  <select
                    value={perfil}
                    onChange={e => setPerfil(e.target.value as PerfilAcesso)}
                  >
                    <option value="gestor">Gestor</option>
                    <option value="secretario">Secretário</option>
                    <option value="ti">TI</option>
                    <option value="funcionario">Funcionário</option>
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
                  const c = cemiterios.find(item => item.id === usuario.cemiterioId)
                  return (
                    <article className="etapa" key={usuario.id}>
                      <div>
                        <strong>{usuario.nomeCompleto}</strong>
                        <p>Usuário: {usuario.nomeUsuario}</p>
                        <p>Cemitério: {c ? `${c.nome} - ${c.cidade}/${c.estado}` : 'Não encontrado'}</p>
                        <p>Acesso: {usuario.tipoAcesso === 'responsavel' ? 'Responsável' : 'Funcionário'}</p>
                        <p>Situação: {(usuario.situacao ?? 'ativo') === 'ativo' ? 'Ativo' : 'Bloqueado'}</p>
                      </div>
                      <button type="button" onClick={() => excluirUsuario(usuario.id)}>Excluir</button>
                    </article>
                  )
                })
              )}
            </div>
          </section>

        ) : pagina === 'cemiterios' ? (
          /* GERENCIAR CEMITÉRIOS */
          <section className="cemiterios">
            <header className="cabecalho">
              <div>
                <h1>Cadastrar cemitérios</h1>
                <p className="descricao">Cadastre seu cemitérios </p>
              </div>
            </header>

            <div className="cartao cadastro-cemiterio">
              <h2>Novo cemitério</h2>
              <p>Preencha os dados para cadastrar uma unidade.</p>

              <form className="formulario-usuario" onSubmit={cadastrarCemiterio}>
                <div className="secao-formulario">
                  <h3>1. Identificação do cemitério</h3>

                  <div className="campo-formulario">
                    <label>Nome fantasia *</label>
                    <input value={nomeFantasia} onChange={e => setNomeFantasia(e.target.value)} placeholder="Nome conhecido do cemitério" required />
                  </div>

                  <div className="campo-formulario">
                    <label>Nome oficial</label>
                    <input value={nomeOficial} onChange={e => setNomeOficial(e.target.value)} placeholder="Nome oficial ou razão social" />
                  </div>

                  <div className="campo-formulario">
                    <label>Natureza jurídica</label>
                    <select value={naturezaJuridica} onChange={e => setNaturezaJuridica(e.target.value as NaturezaJuridica)}>
                      <option value="Pública">Pública</option>
                      <option value="Privada">Privada</option>
                      <option value="Filantrópica">Filantrópica</option>
                      <option value="Mista">Mista</option>
                    </select>
                  </div>

                  <div className="campo-formulario">
                    <label>CNPJ</label>
                    <input value={cnpj} onChange={e => setCnpj(e.target.value)} placeholder="00.000.000/0000-00" />
                  </div>

                  <div className="campo-formulario">
                    <label>Inscrição municipal</label>
                    <input value={inscMunicipal} onChange={e => setInscMunicipal(e.target.value)} placeholder="Inscrição municipal" />
                  </div>
                </div>

                <div className="secao-formulario">
                  <h3>2. Localização</h3>

                  <div className="campo-formulario">
                    <label>CEP</label>
                    <input value={cep} onChange={e => setCep(e.target.value)} placeholder="00000-000" />
                  </div>

                  <div className="campo-formulario">
                    <label>Endereço</label>
                    <input value={endereco} onChange={e => setEndereco(e.target.value)} placeholder="Rua, avenida ou estrada" />
                  </div>

                  <div className="campo-formulario">
                    <label>Número</label>
                    <input value={numero} onChange={e => setNumero(e.target.value)} placeholder="Número" />
                  </div>

                  <div className="campo-formulario">
                    <label>Cidade *</label>
                    <input value={cidade} onChange={e => setCidade(e.target.value)} placeholder="Digite a cidade" required />
                  </div>

                  <div className="campo-formulario">
                    <label>Estado (UF) *</label>
                    <input value={estado} onChange={e => setEstado(e.target.value)} placeholder="Ex.: SP" maxLength={2} required />
                  </div>
                </div>

                <div className="secao-formulario">
                  <h3>3. Informações operacionais</h3>

                  <div className="campo-formulario">
                    <label>Data de inauguração</label>
                    <input type="date" value={dataInauguracao} onChange={e => setDataInauguracao(e.target.value)} />
                  </div>

                  <div className="campo-formulario">
                    <label>Prazo mínimo de exumação - adulto (meses)</label>
                    <input type="number" min="0" value={prazoAdulto} onChange={e => setPrazoAdulto(e.target.value)} />
                  </div>

                  <div className="campo-formulario">
                    <label>Prazo mínimo de exumação - infantil (meses)</label>
                    <input type="number" min="0" value={prazoInfantil} onChange={e => setPrazoInfantil(e.target.value)} />
                  </div>

                  <div className="campo-formulario">
                    <label>Permite sepultamento em gaveta?</label>
                    <select value={String(permiteGaveta)} onChange={e => setPermiteGaveta(e.target.value === 'true')}>
                      <option value="false">Não</option>
                      <option value="true">Sim</option>
                    </select>
                  </div>

                  <div className="campo-formulario">
                    <label>Permite cremação?</label>
                    <select value={String(permiteCremacao)} onChange={e => setPermiteCremacao(e.target.value === 'true')}>
                      <option value="false">Não</option>
                      <option value="true">Sim</option>
                    </select>
                  </div>
                </div>

                <div className="secao-formulario">
                  <h3>4. Administração e taxas</h3>

                  <div className="campo-formulario">
                    <label>Tipo de administração</label>
                    <select value={tipoAdministracao} onChange={e => setTipoAdministracao(e.target.value as TipoAdministracao)}>
                      <option value="Municipal">Municipal</option>
                      <option value="Estadual">Estadual</option>
                      <option value="Federal">Federal</option>
                      <option value="Privada">Privada</option>
                      <option value="Concessionada">Concessionada</option>
                    </select>
                  </div>

                  <div className="campo-formulario">
                    <label>Cobra taxa de manutenção?</label>
                    <select value={String(cobraTaxa)} onChange={e => {
                      const valor = e.target.value === 'true'
                      setCobraTaxa(valor)
                      if (!valor) {
                        setPeriodicidadeTaxa(null)
                        setDiaVencimento('')
                      }
                    }}>
                      <option value="false">Não</option>
                      <option value="true">Sim</option>
                    </select>
                  </div>

                  {cobraTaxa && (
                    <>
                      <div className="campo-formulario">
                        <label>Periodicidade da taxa *</label>
                        <select value={periodicidadeTaxa ?? ''} onChange={e => setPeriodicidadeTaxa(e.target.value as PeriodicidadeTaxa)} required>
                          <option value="">Selecione</option>
                          <option value="Mensal">Mensal</option>
                          <option value="Semestral">Semestral</option>
                          <option value="Anual">Anual</option>
                        </select>
                      </div>

                      <div className="campo-formulario">
                        <label>Dia de vencimento padrão *</label>
                        <input type="number" min="1" max="31" value={diaVencimento} onChange={e => setDiaVencimento(e.target.value)} placeholder="De 1 a 31" required />
                      </div>
                    </>
                  )}
                </div>

                <div className="secao-formulario">
                  <h3>5. Situação e tipologia</h3>

                  <div className="campo-formulario">
                    <label>Situação do cemitério *</label>
                    <select value={statusCemiterio} onChange={e => setStatusCemiterio(e.target.value as StatusCemiterio)}>
                      <option value="ativo">Ativo</option>
                      <option value="inativo">Inativo</option>
                      <option value="interditado">Interditado</option>
                    </select>
                  </div>

                  <div className="campo-formulario">
                    <label>ID da tipologia</label>
                    <input type="number" min="1" value={idTipologia} onChange={e => setIdTipologia(e.target.value)} required />
                  </div>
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
                      <strong>{c.nome_fantasia || c.nome}</strong>
                      <p>{c.cidade}/{c.uf || c.estado}</p>
                      <p>Situação: <strong>{nomeStatus(c.status)}</strong></p>
                    </div>

                    <button type="button" onClick={() => alterarSituacao(c.id)}>
                      {c.status === 'ativo' ? 'Desativar' : 'Ativar'}
                    </button>

                    <button type="button" onClick={() => {
                      setCemiterioSelecionado(c.id)
                      setPagina('detalhes')
                      setMensagem('')
                    }}>
                      Ver detalhes
                    </button>

                    <button type="button" onClick={() => excluirCemiterio(c.id)}>
                      Excluir
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>

        ) : pagina === 'detalhes' ? (
          /* DETALHES DO CEMITÉRIO */
          <section className="cemiterios">
            {(() => {
              const c = cemiterios.find(item => item.id === cemiterioSelecionado)

              if (!c) {
                return (
                  <div className="cartao">
                    <h2>Cemitério não encontrado</h2>
                    <button type="button" onClick={() => setPagina('cemiterios')}>Voltar para cemitérios</button>
                  </div>
                )
              }

              const vinculados = usuarios.filter(u => u.cemiterioId === c.id)

              return (
                <>
                  <header className="cabecalho">
                    <div>
                      <p className="subtitulo">GESTÃO DE UNIDADES</p>
                      <h1>{c.nome_fantasia}</h1>
                      <p className="descricao">{c.cidade}/{c.uf}</p>
                    </div>
                  </header>

                  <div className="cartao">
                    <h2>Identificação</h2>
                    <p><strong>Nome fantasia:</strong> {c.nome_fantasia}</p>
                    <p><strong>Nome oficial:</strong> {c.nome_oficial || 'Não informado'}</p>
                    <p><strong>Natureza jurídica:</strong> {c.natureza_juridica}</p>
                    <p><strong>CNPJ:</strong> {c.cnpj || 'Não informado'}</p>
                    <p><strong>Inscrição municipal:</strong> {c.insc_municipal || 'Não informado'}</p>
                  </div>

                  <div className="cartao">
                    <h2>Localização</h2>
                    <p><strong>CEP:</strong> {c.cep || 'Não informado'}</p>
                    <p><strong>Endereço:</strong> {c.endereco || 'Não informado'}, {c.numero}</p>
                    <p><strong>Cidade:</strong> {c.cidade}</p>
                    <p><strong>Estado:</strong> {c.uf}</p>
                  </div>

                  <div className="cartao">
                    <h2>Informações operacionais</h2>
                    <p><strong>Inauguração:</strong> {c.dth_inauguracao || 'Não informado'}</p>
                    <p><strong>Exumação adulto:</strong> {c.prazo_minimo_exumacao_adulto_meses} meses</p>
                    <p><strong>Exumação infantil:</strong> {c.prazo_minimo_exumacao_infantil_meses} meses</p>
                    <p><strong>Sepultamento em gaveta:</strong> {c.permite_sepultamento_gaveta ? 'Sim' : 'Não'}</p>
                    <p><strong>Cremação:</strong> {c.permite_cremacao ? 'Sim' : 'Não'}</p>
                  </div>

                  <div className="cartao">
                    <h2>Administração e taxas</h2>
                    <p><strong>Administração:</strong> {c.tipo_administracao}</p>
                    <p><strong>Cobra taxa:</strong> {c.cobra_taxa_manutencao ? 'Sim' : 'Não'}</p>
                    {c.cobra_taxa_manutencao && (
                      <>
                        <p><strong>Periodicidade:</strong> {c.periodicidade_taxa}</p>
                        <p><strong>Dia de vencimento:</strong> {c.dia_vencimento_padrao}</p>
                      </>
                    )}
                  </div>

                  <div className="cartao">
                    <h2>Situação e usuários</h2>
                    <p><strong>Situação:</strong> {nomeStatus(c.status)}</p>
                    <p><strong>Tipologia:</strong> {c.id_tipologia}</p>
                    <p><strong>Usuários vinculados:</strong> {vinculados.length}</p>
                  </div>

                  <div className="cartao">
                    <h2>Usuários autorizados</h2>
                    {vinculados.length === 0 ? (
                      <p>Nenhum usuário vinculado a este cemitério.</p>
                    ) : (
                      vinculados.map(usuario => (
                        <article className="etapa" key={usuario.id}>
                          <div>
                            <strong>{usuario.nomeCompleto}</strong>
                            <p>Login: {usuario.nomeUsuario}</p>
                            <p>Tipo de acesso: {usuario.tipoAcesso === 'responsavel' ? 'Responsável' : 'Funcionário'}</p>
                          </div>
                        </article>
                      ))
                    )}
                  </div>

                  <button type="button" onClick={() => setPagina('cemiterios')}>Voltar para cemitérios</button>
                </>
              )
            })()}
          </section>

        ) : pagina === 'responsaveis' ? (
          /* RESPONSÁVEIS */
          <section>
            <div className="cartao cartao-novo-responsavel">

              <h2>Novo responsável</h2>

              <div className="campo-formulario">
                <label>Pesquisar responsável</label>
                <input
                  type="text"
                  className="campo-pesquisa-responsavel"
                  value={pesquisaResponsavel}
                  onChange={e => setPesquisaResponsavel(e.target.value)}
                  placeholder="Digite o nome do responsável..."
                />
              </div>

              <div className="campo-formulario">
                <label>Nome completo</label>
                <input
                  type="text"
                  value={nomeResponsavel}
                  onChange={e => setNomeResponsavel(e.target.value)}
                  placeholder="Digite o nome completo"
                />
              </div>

              <div className="campo-formulario">
                <label>Telefone</label>
                <input
                  type="tel"
                  value={telefoneResponsavel}
                  onChange={e => setTelefoneResponsavel(e.target.value)}
                  placeholder="(00) 00000-0000"
                />
              </div>

              <div className="campo-formulario">
                <label>E-mail</label>
                <input
                  type="email"
                  value={emailResponsavel}
                  onChange={e => setEmailResponsavel(e.target.value)}
                  placeholder="Digite o e-mail"
                />
              </div>

              <div className="campo-formulario">
                <label>Cemitério vinculado</label>
                <select
                  value={cemiterioResponsavel}
                  onChange={e => setCemiterioResponsavel(Number(e.target.value))}
                >
                  <option value="">Selecione um cemitério</option>
                  {cemiterios.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.nome_fantasia}
                    </option>
                  ))}
                </select>
              </div>

              <button className="botao-cadastrar" onClick={cadastrarResponsavel}>
                {responsavelEditando !== null
                  ? 'Salvar alterações'
                  : '+ Cadastrar responsável'}
              </button>

            </div>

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

              {responsaveis.length === 0 ? (
                <p>Nenhum responsável cadastrado.</p>
              ) : (
                responsaveis.map(r => (
                  <article className="etapa" key={r.id}>
                    <div>
                      <strong>{r.nomeCompleto}</strong>

                      <p>Telefone: {r.telefone}</p>
                      <p>E-mail: {r.email}</p>

                      <p>
                        Cemitério: {
                          cemiterios.find(c => c.id === r.cemiterioId)?.nome_fantasia
                          || 'Cemitério não encontrado'
                        }
                      </p>

                      <p>Situação: {r.situacao}</p>

                      < div className="acoes-responsavel">
                        <button className="botao-cadastrar" onClick={() => editarResponsavel(r)} >  Editar responsável</button>
                        <button className="botao-excluir" onClick={() => excluirResponsavel(r.id)} >Excluir Responsável</button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>

          /* JAZIGOS*/
        ) : pagina === 'jazigos' ? (
          <section>
            <div className="cartao">
              <h2>Novo jazigo</h2>

              <div className="campo-formulario">
                <label>Quadra</label>
                <input
                  type="text"
                  value={quadraJazigo}
                  onChange={(e) => setQuadraJazigo(e.target.value)}
                  placeholder="Digite a quadra"
                />
              </div>

              <div className="campo-formulario">
                <label>Lote</label>
                <input
                  type="text"
                  value={loteJazigo}
                  onChange={(e) => setLoteJazigo(e.target.value)}
                  placeholder="Digite o lote"
                />
              </div>

              <div className="campo-formulario">
                <label>Capacidade</label>
                <input type="number" min="1" value={capacidadeJazigo} onChange={(e) => setCapacidadeJazigo(e.target.value)} placeholder="Nº de pessoas" /></div>
              <div className="cartao">
                <h2>Jazigos cadastrados</h2>
                <button className="botao-cadastrar" onClick={() => setMostrarJazigos(!mostrarJazigos)}>
                  {mostrarJazigos ? 'Ocultar jazigos' : 'Mostrar jazigos'}
                </button>


                {mostrarJazigos && (
                  <>
                    {jazigos.filter(j => j.cemiterioId === cemiterioSelecionado).length === 0 ? (
                      <p>Nenhum jazigo cadastrado.</p>
                    ) : (
                      jazigos
                        .filter(j => j.cemiterioId === cemiterioSelecionado)
                        .map(j => {
                          const ocupacao = falecidos.filter(
                            f => f.jazigoId === j.id
                          ).length

                          const disponiveis = j.capacidade - ocupacao

                          const percentualOcupacao = j.capacidade > 0
                            ? Math.min((ocupacao / j.capacidade) * 100, 100)
                            : 0

                          return (
                            <article className="etapa" key={j.id}>
                              <div>
                                <strong>Jazigo #{j.id}</strong>

                                <div className="campos-jazigo">
                                  <p>Quadra: {j.quadra}</p>
                                  <p>Lote: {j.lote}</p>
                                  <p>Capacidade total: {j.capacidade} pessoas</p>
                                  <p>Ocupadas: {ocupacao} pessoas</p>
                                  <p>Vagas disponíveis: {disponiveis}</p>

                                  <div className="barra-ocupacao">
                                    <div
                                      className={`barra-ocupacao-preenchida ${percentualOcupacao === 0
                                          ? 'ocupacao-livre'
                                          : percentualOcupacao >= 100
                                            ? 'ocupacao-lotada'
                                            : 'ocupacao-parcial'
                                        }`}
                                      style={{ width: `${percentualOcupacao}%` }}
                                    />
                                  </div>

                                  <p className="texto-ocupacao">
                                    {Math.round(percentualOcupacao)}% ocupado
                                  </p>
                                </div>

                                <p>
                                  Situação: {
                                    ocupacao >= j.capacidade
                                      ? 'Lotado'
                                      : ocupacao > 0
                                        ? 'Parcialmente ocupado'
                                        : 'Livre'
                                  }
                                </p>
                              </div>
                            </article>
                          )
                        })
                    )}
                  </>
                )}
              </div>

              <button className="botao-cadastrar" onClick={cadastrarJazigo} >  Cadastrar jazigo</button>
            </div>
          </section>

        ) : pagina === 'aprovacoes' ? (

          /* APROVAÇÕES */
          <section>
            <header className="cabecalho">
              <div>
                <p className="subtitulo">GESTÃO DE SOLICITAÇÕES</p>
                <h1>Aprovações</h1>
                <p className="descricao">Área destinada às futuras solicitações de acesso.</p>
              </div>
            </header>

            <div className="cartao">
              <h2>Nenhuma solicitação pendente</h2>
              <p>A área de aprovações será implementada em uma próxima etapa.</p>
            </div>
          </section>

        ) : (
          /* PÁGINA INICIAL */
          <>
            <header className="cabecalho">
              <div>
                <p className="subtitulo">GESTÃO DO SISTEMA</p>
                <h1>{cemiterioAtual ? cemiterioAtual.nome : 'Painel administrativo'}</h1>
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

            <section className="cartao selecao-cemiterio">
              <h2>Unidade selecionada</h2>
              <p>Escolha o cemitério que deseja visualizar no painel.</p>

              <div className="campo-formulario">
                <label>Cemitério</label>
                <select
                  value={cemiterioSelecionado ?? ''}
                  onChange={e => setCemiterioSelecionado(e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">Selecione um cemitério</option>
                  {cemiterios.map(c => (
                    <option key={c.id} value={c.id}>{c.nome} - {c.cidade}/{c.estado}</option>
                  ))}
                </select>
              </div>

              {cemiterioAtual && (
                <div className="cemiterio-atual">
                  <strong>Cemitério atual:</strong>
                  <p>{cemiterioAtual.nome} - {cemiterioAtual.cidade}/{cemiterioAtual.estado}</p>
                  <p>Situação: {nomeStatus(cemiterioAtual.status)}</p>
                </div>
              )}
            </section>

            <section className="boas-vindas">
              <div>
                <p className="boas-vindas-label">MEMORIAL MAP</p>
                <h2>Organizando memórias,<br />conectando histórias.</h2>
                <p>
                  {cemiterioAtual
                    ? `Gerencie os acessos e acompanhe os usuários do cemitério ${cemiterioAtual.nome}.`
                    : 'Selecione um cemitério acima para visualizar os dados da unidade.'}
                </p>
              </div>
              <div className="boas-vindas-icone">🕊️</div>
            </section>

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
                  <div className="cartao-topo"><span className="cartao-icone azul">⚰</span><span className="cartao-legenda">UNIDADE</span></div>
                  <p className="cartao-numero">{cemiterioAtual ? '1' : '0'}</p>
                  <h3>Cemitério selecionado</h3>
                  <p className="cartao-descricao">{cemiterioAtual ? cemiterioAtual.nome : 'Nenhuma unidade selecionada'}</p>
                </article>

                <article className="cartao">
                  <div className="cartao-topo"><span className="cartao-icone dourado">♙</span><span className="cartao-legenda">ACESSOS</span></div>
                  <p className="cartao-numero">{cemiterioAtual ? totalUsuariosCemiterio : '—'}</p>
                  <h3>Usuários cadastrados</h3>
                  <p className="cartao-descricao">Usuários vinculados a esta unidade</p>
                </article>

                <article className="cartao">
                  <div className="cartao-topo"><span className="cartao-icone azul">♙</span><span className="cartao-legenda">RESPONSÁVEIS</span></div>
                  <p className="cartao-numero">{cemiterioAtual ? totalResponsaveisCemiterio : '—'}</p>
                  <h3>Responsáveis</h3>
                  <p className="cartao-descricao">Responsáveis vinculados ao cemitério</p>
                </article>

                <article className="cartao">
                  <div className="cartao-topo"><span className="cartao-icone laranja">♙</span><span className="cartao-legenda">EQUIPE</span></div>
                  <p className="cartao-numero">{cemiterioAtual ? totalFuncionariosCemiterio : '—'}</p>
                  <h3>Funcionários</h3>
                  <p className="cartao-descricao">Funcionários autorizados nesta unidade</p>
                </article>
              </div>
            </section>

            <section className="atividade">
              <div>
                <h2>Próximas etapas</h2>
                <p>O que vamos preparar no painel</p>
              </div>

              <div className="etapa">
                <span>1</span>
                <div>
                  <strong>Gestão de cemitérios</strong>
                  <p>Consultar e organizar os cemitérios cadastrados.</p>
                </div>
                <span className="etapa-status">Em desenvolvimento</span>
              </div>

              <div className="etapa">
                <span>2</span>
                <div>
                  <strong>Cadastro de responsáveis</strong>
                  <p>Identificar quem solicita acesso administrativo.</p>
                </div>
                <span className="etapa-status">Em desenvolvimento</span>
              </div>

              <div className="etapa">
                <span>3</span>
                <div>
                  <strong>Aprovação manual</strong>
                  <p>Permitir que o administrador analise cada solicitação.</p>
                </div>
                <span className="etapa-status">Em desenvolvimento</span>
              </div>
            </section>

            <footer className="rodape">Memorial Map © 2026 · Painel administrativo</footer>
          </>
        )}
      </main>
    </div>
  )
}

export default App
