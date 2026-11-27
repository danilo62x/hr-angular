import type {
  Candidate,
  DashboardSeries,
  Department,
  Employee,
  Job,
  LeaveRequest,
  Payslip,
  TimeEntry,
} from './types'

// Curated Unsplash sets (IDs verificados). people = avatares de funcionários/candidatos.
const IMG = {
  office: ['1497366216548-37526070297c','1497366811353-6870744d04b2','1542744173-8e7e53415bb0','1568992687947-868a62a9f521','1521737711867-e3b97375f902','1504384308090-c894fdcc538d','1560264280-88b68371db39','1486312338219-ce68d2c6f44d','1521791136064-7986c2920216','1560472354-b33ff0c44a43','1516321318423-f06f85e504b3','1600880292203-757bb62b4baf'],
  people: ['1500648767791-00dcc994a43e','1494790108377-be9c29b29330','1507003211169-0a1dd7228f2d','1438761681033-6461ffad8d80','1633332755192-727a05c4013d','1573496359142-b8d87734a5a2'],
}
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h }
function unsplash(id: string, w: number, h: number): string { return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format` }
const photo = (seed: number) => unsplash(IMG.people[imgHash(`hr-${seed}`) % IMG.people.length], 160, 160)

// ---- Departments --------------------------------------------------------

export const DEPARTMENTS: Department[] = [
  { id: 1, name: 'Engenharia', icon: 'code', color: '#465fff' },
  { id: 2, name: 'Produto & Design', icon: 'layers', color: '#7592ff' },
  { id: 3, name: 'Vendas', icon: 'trending-up', color: '#12b76a' },
  { id: 4, name: 'Marketing', icon: 'award', color: '#f79009' },
  { id: 5, name: 'People & RH', icon: 'users', color: '#0ba5ec' },
  { id: 6, name: 'Financeiro', icon: 'file-text', color: '#f04438' },
]

// ---- Employees (~24) ----------------------------------------------------

export const EMPLOYEES: Employee[] = [
  { id: 1, name: 'Ana Martins', email: 'ana.martins@nimbus.com', phone: '+55 11 99999-1001', avatar: photo(1), role: 'Head of People', departmentId: 5, managerId: null, admission: '2019-02-11', salary: 24000, status: 'active', contract: 'clt', location: 'São Paulo, SP', birthday: '1986-05-31' },
  { id: 2, name: 'Bruno Lima', email: 'bruno.lima@nimbus.com', phone: '+55 11 99999-1002', avatar: photo(2), role: 'Engineering Manager', departmentId: 1, managerId: 1, admission: '2020-06-01', salary: 22000, status: 'active', contract: 'clt', location: 'São Paulo, SP', birthday: '1989-06-02' },
  { id: 3, name: 'Carla Souza', email: 'carla.souza@nimbus.com', phone: '+55 11 99999-1003', avatar: photo(3), role: 'Senior Frontend Engineer', departmentId: 1, managerId: 2, admission: '2021-03-15', salary: 16000, status: 'active', contract: 'clt', location: 'Remoto', birthday: '1992-11-08' },
  { id: 4, name: 'Diego Rocha', email: 'diego.rocha@nimbus.com', phone: '+55 11 99999-1004', avatar: photo(4), role: 'Backend Engineer', departmentId: 1, managerId: 2, admission: '2022-01-10', salary: 14000, status: 'vacation', contract: 'clt', location: 'Remoto', birthday: '1994-06-15' },
  { id: 5, name: 'Eduarda Nunes', email: 'eduarda.nunes@nimbus.com', phone: '+55 11 99999-1005', avatar: photo(5), role: 'Product Designer', departmentId: 2, managerId: 1, admission: '2021-09-20', salary: 13500, status: 'active', contract: 'clt', location: 'São Paulo, SP', birthday: '1995-03-22' },
  { id: 6, name: 'Felipe Carvalho', email: 'felipe.carvalho@nimbus.com', phone: '+55 11 99999-1006', avatar: photo(6), role: 'Product Manager', departmentId: 2, managerId: 1, admission: '2020-11-02', salary: 18000, status: 'active', contract: 'clt', location: 'São Paulo, SP', birthday: '1990-06-09' },
  { id: 7, name: 'Gabriela Dias', email: 'gabriela.dias@nimbus.com', phone: '+55 11 99999-1007', avatar: photo(7), role: 'Sales Lead', departmentId: 3, managerId: 1, admission: '2019-08-19', salary: 17000, status: 'active', contract: 'clt', location: 'Rio de Janeiro, RJ', birthday: '1988-12-01' },
  { id: 8, name: 'Henrique Alves', email: 'henrique.alves@nimbus.com', phone: '+55 11 99999-1008', avatar: photo(8), role: 'Account Executive', departmentId: 3, managerId: 7, admission: '2022-04-04', salary: 9000, status: 'active', contract: 'clt', location: 'Rio de Janeiro, RJ', birthday: '1996-06-27' },
  { id: 9, name: 'Isabela Ferreira', email: 'isabela.ferreira@nimbus.com', phone: '+55 11 99999-1009', avatar: photo(9), role: 'SDR', departmentId: 3, managerId: 7, admission: '2023-02-13', salary: 5500, status: 'active', contract: 'clt', location: 'Remoto', birthday: '1999-01-18' },
  { id: 10, name: 'João Pereira', email: 'joao.pereira@nimbus.com', phone: '+55 11 99999-1010', avatar: photo(10), role: 'Growth Marketer', departmentId: 4, managerId: 1, admission: '2021-07-26', salary: 12000, status: 'leave', contract: 'clt', location: 'São Paulo, SP', birthday: '1993-09-30' },
  { id: 11, name: 'Karina Mendes', email: 'karina.mendes@nimbus.com', phone: '+55 11 99999-1011', avatar: photo(11), role: 'Content Lead', departmentId: 4, managerId: 10, admission: '2022-10-03', salary: 11000, status: 'active', contract: 'pj', location: 'Remoto', birthday: '1991-05-29' },
  { id: 12, name: 'Lucas Barbosa', email: 'lucas.barbosa@nimbus.com', phone: '+55 11 99999-1012', avatar: photo(12), role: 'DevOps Engineer', departmentId: 1, managerId: 2, admission: '2021-05-17', salary: 17500, status: 'active', contract: 'clt', location: 'Remoto', birthday: '1990-10-12' },
  { id: 13, name: 'Mariana Castro', email: 'mariana.castro@nimbus.com', phone: '+55 11 99999-1013', avatar: photo(13), role: 'QA Engineer', departmentId: 1, managerId: 2, admission: '2023-01-09', salary: 9500, status: 'active', contract: 'clt', location: 'São Paulo, SP', birthday: '1997-06-04' },
  { id: 14, name: 'Nicolas Teixeira', email: 'nicolas.teixeira@nimbus.com', phone: '+55 11 99999-1014', avatar: photo(14), role: 'UX Researcher', departmentId: 2, managerId: 6, admission: '2022-08-22', salary: 11500, status: 'vacation', contract: 'clt', location: 'São Paulo, SP', birthday: '1994-02-14' },
  { id: 15, name: 'Olívia Ramos', email: 'olivia.ramos@nimbus.com', phone: '+55 11 99999-1015', avatar: photo(15), role: 'People Partner', departmentId: 5, managerId: 1, admission: '2020-03-30', salary: 13000, status: 'active', contract: 'clt', location: 'São Paulo, SP', birthday: '1992-06-11' },
  { id: 16, name: 'Pedro Gomes', email: 'pedro.gomes@nimbus.com', phone: '+55 11 99999-1016', avatar: photo(16), role: 'Recruiter', departmentId: 5, managerId: 15, admission: '2023-06-12', salary: 7500, status: 'active', contract: 'clt', location: 'Remoto', birthday: '1996-11-23' },
  { id: 17, name: 'Quésia Lopes', email: 'quesia.lopes@nimbus.com', phone: '+55 11 99999-1017', avatar: photo(17), role: 'Finance Analyst', departmentId: 6, managerId: 1, admission: '2021-12-01', salary: 10500, status: 'active', contract: 'clt', location: 'São Paulo, SP', birthday: '1993-04-07' },
  { id: 18, name: 'Rafael Moreira', email: 'rafael.moreira@nimbus.com', phone: '+55 11 99999-1018', avatar: photo(18), role: 'Controller', departmentId: 6, managerId: 1, admission: '2019-05-06', salary: 19000, status: 'active', contract: 'clt', location: 'São Paulo, SP', birthday: '1985-06-19' },
  { id: 19, name: 'Sofia Cardoso', email: 'sofia.cardoso@nimbus.com', phone: '+55 11 99999-1019', avatar: photo(19), role: 'Mobile Engineer', departmentId: 1, managerId: 2, admission: '2022-11-28', salary: 15000, status: 'active', contract: 'pj', location: 'Remoto', birthday: '1995-08-16' },
  { id: 20, name: 'Thiago Ribeiro', email: 'thiago.ribeiro@nimbus.com', phone: '+55 11 99999-1020', avatar: photo(20), role: 'Data Analyst', departmentId: 2, managerId: 6, admission: '2023-03-20', salary: 10000, status: 'active', contract: 'clt', location: 'Remoto', birthday: '1998-06-25' },
  { id: 21, name: 'Ursula Pinto', email: 'ursula.pinto@nimbus.com', phone: '+55 11 99999-1021', avatar: photo(21), role: 'Customer Success', departmentId: 3, managerId: 7, admission: '2021-10-14', salary: 9000, status: 'active', contract: 'clt', location: 'Rio de Janeiro, RJ', birthday: '1994-12-30' },
  { id: 22, name: 'Vitor Azevedo', email: 'vitor.azevedo@nimbus.com', phone: '+55 11 99999-1022', avatar: photo(22), role: 'Design Intern', departmentId: 2, managerId: 5, admission: '2024-02-05', salary: 2200, status: 'active', contract: 'intern', location: 'São Paulo, SP', birthday: '2002-07-02' },
  { id: 23, name: 'Wanessa Lima', email: 'wanessa.lima@nimbus.com', phone: '+55 11 99999-1023', avatar: photo(23), role: 'Performance Marketer', departmentId: 4, managerId: 10, admission: '2020-09-08', salary: 11000, status: 'terminated', contract: 'clt', location: 'São Paulo, SP', birthday: '1991-03-15' },
  { id: 24, name: 'Xavier Costa', email: 'xavier.costa@nimbus.com', phone: '+55 11 99999-1024', avatar: photo(24), role: 'Backend Intern', departmentId: 1, managerId: 2, admission: '2024-03-18', salary: 2400, status: 'active', contract: 'intern', location: 'Remoto', birthday: '2001-06-10' },
]

// ---- Jobs (~8) ----------------------------------------------------------

export const JOBS: Job[] = [
  {
    id: 1, slug: 'engenheiro-frontend-senior', title: 'Engenheiro(a) Frontend Sênior', departmentId: 1,
    level: 'senior', location: 'Remoto', mode: 'remote', contract: 'clt', status: 'open',
    salaryFrom: 14000, salaryTo: 18000, openings: 2, postedAt: '2026-04-28',
    summary: 'Construa interfaces de alta performance em React e TypeScript ao lado de um time produto-engenharia colaborativo.',
    requirements: ['5+ anos com React e TypeScript', 'Experiência com testes e CI/CD', 'Familiaridade com design systems', 'Inglês intermediário'],
    benefits: ['Plano de saúde', 'Vale-refeição', 'Home office', 'Stock options'],
  },
  {
    id: 2, slug: 'product-designer', title: 'Product Designer', departmentId: 2,
    level: 'mid', location: 'São Paulo, SP', mode: 'hybrid', contract: 'clt', status: 'open',
    salaryFrom: 10000, salaryTo: 14000, openings: 1, postedAt: '2026-05-02',
    summary: 'Desenhe fluxos ponta a ponta, do discovery à entrega, conduzindo pesquisa e prototipação.',
    requirements: ['Portfólio sólido em produtos digitais', 'Domínio de Figma', 'Experiência com pesquisa com usuários'],
    benefits: ['Plano de saúde', 'Vale-refeição', 'Auxílio home office', 'Day off no aniversário'],
  },
  {
    id: 3, slug: 'account-executive', title: 'Account Executive', departmentId: 3,
    level: 'mid', location: 'Rio de Janeiro, RJ', mode: 'onsite', contract: 'clt', status: 'open',
    salaryFrom: 7000, salaryTo: 11000, openings: 3, postedAt: '2026-05-10',
    summary: 'Conduza o ciclo completo de vendas B2B, da qualificação ao fechamento, batendo metas trimestrais.',
    requirements: ['3+ anos em vendas B2B SaaS', 'Histórico de bater metas', 'CRM no sangue'],
    benefits: ['Comissão agressiva', 'Plano de saúde', 'Vale-refeição'],
  },
  {
    id: 4, slug: 'devops-engineer', title: 'DevOps Engineer', departmentId: 1,
    level: 'senior', location: 'Remoto', mode: 'remote', contract: 'pj', status: 'open',
    salaryFrom: 15000, salaryTo: 20000, openings: 1, postedAt: '2026-04-15',
    summary: 'Mantenha e evolua nossa infraestrutura cloud, pipelines e observabilidade.',
    requirements: ['Kubernetes e Terraform', 'AWS ou GCP', 'Cultura de SRE'],
    benefits: ['100% remoto', 'Horário flexível', 'Budget de aprendizado'],
  },
  {
    id: 5, slug: 'people-partner', title: 'People Partner', departmentId: 5,
    level: 'mid', location: 'São Paulo, SP', mode: 'hybrid', contract: 'clt', status: 'paused',
    salaryFrom: 9000, salaryTo: 13000, openings: 1, postedAt: '2026-03-30',
    summary: 'Seja a ponte entre liderança e times, cuidando de cultura, desenvolvimento e clima.',
    requirements: ['Experiência como BP', 'Forte comunicação', 'Visão de negócio'],
    benefits: ['Plano de saúde', 'Vale-refeição', 'Auxílio creche'],
  },
  {
    id: 6, slug: 'data-analyst', title: 'Data Analyst', departmentId: 2,
    level: 'junior', location: 'Remoto', mode: 'remote', contract: 'clt', status: 'open',
    salaryFrom: 6000, salaryTo: 9000, openings: 2, postedAt: '2026-05-18',
    summary: 'Transforme dados em decisões: dashboards, análises e suporte a produto.',
    requirements: ['SQL avançado', 'Python ou R', 'Storytelling com dados'],
    benefits: ['Home office', 'Plano de saúde', 'Gympass'],
  },
  {
    id: 7, slug: 'mobile-engineer', title: 'Mobile Engineer', departmentId: 1,
    level: 'mid', location: 'Remoto', mode: 'remote', contract: 'clt', status: 'open',
    salaryFrom: 11000, salaryTo: 15000, openings: 1, postedAt: '2026-05-06',
    summary: 'Desenvolva nosso app multiplataforma com foco em qualidade e performance.',
    requirements: ['React Native ou Flutter', 'Publicação em lojas', 'Testes automatizados'],
    benefits: ['Plano de saúde', 'Home office', 'Stock options'],
  },
  {
    id: 8, slug: 'tech-lead-backend', title: 'Tech Lead Backend', departmentId: 1,
    level: 'lead', location: 'São Paulo, SP', mode: 'hybrid', contract: 'clt', status: 'closed',
    salaryFrom: 20000, salaryTo: 26000, openings: 1, postedAt: '2026-02-20',
    summary: 'Lidere tecnicamente um squad backend, definindo arquitetura e mentorando engenheiros.',
    requirements: ['Liderança técnica comprovada', 'Sistemas distribuídos', 'Mentoria'],
    benefits: ['PLR', 'Plano de saúde premium', 'Stock options'],
  },
]

// ---- Candidates (~20 spread across stages) ------------------------------

const cphoto = (seed: number) => unsplash(IMG.people[imgHash(`cand-${seed}`) % IMG.people.length], 120, 120)

export const CANDIDATES: Candidate[] = [
  { id: 1, name: 'Alice Fonseca', email: 'alice.fonseca@mail.com', avatar: cphoto(1), jobId: 1, stage: 'triagem', rating: 3, appliedAt: '2026-05-20', source: 'LinkedIn', resume: '6 anos de React, ex-fintech, foco em performance.' },
  { id: 2, name: 'Caio Brandão', email: 'caio.brandao@mail.com', avatar: cphoto(2), jobId: 1, stage: 'entrevista', rating: 4, appliedAt: '2026-05-15', source: 'Indicação', resume: 'Especialista em design systems e acessibilidade.' },
  { id: 3, name: 'Daniela Vasques', email: 'daniela.vasques@mail.com', avatar: cphoto(3), jobId: 1, stage: 'teste', rating: 4, appliedAt: '2026-05-12', source: 'Site de carreiras', resume: 'Forte em TypeScript e testes; veio de SaaS B2B.' },
  { id: 4, name: 'Eduardo Pires', email: 'eduardo.pires@mail.com', avatar: cphoto(4), jobId: 1, stage: 'proposta', rating: 5, appliedAt: '2026-05-04', source: 'LinkedIn', resume: 'Sênior com liderança técnica leve, ótima entrevista.' },
  { id: 5, name: 'Fernanda Goulart', email: 'fernanda.goulart@mail.com', avatar: cphoto(5), jobId: 1, stage: 'reprovado', rating: 2, appliedAt: '2026-05-08', source: 'Gupy', resume: 'Pouca aderência com a stack atual.' },
  { id: 6, name: 'Gustavo Pacheco', email: 'gustavo.pacheco@mail.com', avatar: cphoto(6), jobId: 2, stage: 'triagem', rating: 3, appliedAt: '2026-05-22', source: 'Behance', resume: 'Portfólio forte em produtos mobile.' },
  { id: 7, name: 'Helena Sá', email: 'helena.sa@mail.com', avatar: cphoto(7), jobId: 2, stage: 'entrevista', rating: 4, appliedAt: '2026-05-18', source: 'Indicação', resume: 'Discovery e pesquisa muito bem estruturados.' },
  { id: 8, name: 'Igor Fontes', email: 'igor.fontes@mail.com', avatar: cphoto(8), jobId: 2, stage: 'teste', rating: 3, appliedAt: '2026-05-14', source: 'LinkedIn', resume: 'Bom em prototipação, a validar craft visual.' },
  { id: 9, name: 'Júlia Marques', email: 'julia.marques@mail.com', avatar: cphoto(9), jobId: 2, stage: 'contratado', rating: 5, appliedAt: '2026-04-25', source: 'Site de carreiras', resume: 'Contratada — start em junho.' },
  { id: 10, name: 'Kevin Andrade', email: 'kevin.andrade@mail.com', avatar: cphoto(10), jobId: 3, stage: 'triagem', rating: 3, appliedAt: '2026-05-21', source: 'Gupy', resume: 'Experiência sólida em vendas B2B.' },
  { id: 11, name: 'Larissa Brito', email: 'larissa.brito@mail.com', avatar: cphoto(11), jobId: 3, stage: 'triagem', rating: 4, appliedAt: '2026-05-23', source: 'LinkedIn', resume: 'Bateu meta por 6 trimestres seguidos.' },
  { id: 12, name: 'Marcelo Tavares', email: 'marcelo.tavares@mail.com', avatar: cphoto(12), jobId: 3, stage: 'entrevista', rating: 3, appliedAt: '2026-05-16', source: 'Indicação', resume: 'Boa energia comercial, validar fit cultural.' },
  { id: 13, name: 'Natália Reis', email: 'natalia.reis@mail.com', avatar: cphoto(13), jobId: 3, stage: 'proposta', rating: 4, appliedAt: '2026-05-06', source: 'LinkedIn', resume: 'Proposta enviada, aguardando retorno.' },
  { id: 14, name: 'Otávio Lemos', email: 'otavio.lemos@mail.com', avatar: cphoto(14), jobId: 4, stage: 'entrevista', rating: 4, appliedAt: '2026-05-11', source: 'Site de carreiras', resume: 'K8s + Terraform, vindo de scale-up.' },
  { id: 15, name: 'Patrícia Nóbrega', email: 'patricia.nobrega@mail.com', avatar: cphoto(15), jobId: 4, stage: 'teste', rating: 5, appliedAt: '2026-05-09', source: 'Indicação', resume: 'Excelente em observabilidade e SRE.' },
  { id: 16, name: 'Renato Quintela', email: 'renato.quintela@mail.com', avatar: cphoto(16), jobId: 6, stage: 'triagem', rating: 3, appliedAt: '2026-05-24', source: 'LinkedIn', resume: 'SQL forte, primeiro emprego em dados.' },
  { id: 17, name: 'Sabrina Ito', email: 'sabrina.ito@mail.com', avatar: cphoto(17), jobId: 6, stage: 'entrevista', rating: 4, appliedAt: '2026-05-19', source: 'Gupy', resume: 'Python + storytelling de dados muito bom.' },
  { id: 18, name: 'Tales Veloso', email: 'tales.veloso@mail.com', avatar: cphoto(18), jobId: 7, stage: 'triagem', rating: 3, appliedAt: '2026-05-22', source: 'LinkedIn', resume: 'React Native com apps publicados.' },
  { id: 19, name: 'Vera Coelho', email: 'vera.coelho@mail.com', avatar: cphoto(19), jobId: 7, stage: 'teste', rating: 4, appliedAt: '2026-05-13', source: 'Site de carreiras', resume: 'Flutter sênior, ótimo code challenge.' },
  { id: 20, name: 'Wallace Dantas', email: 'wallace.dantas@mail.com', avatar: cphoto(20), jobId: 7, stage: 'reprovado', rating: 2, appliedAt: '2026-05-07', source: 'Gupy', resume: 'Sem disponibilidade no prazo necessário.' },
]

// ---- Time entries (a recent period for several employees) ---------------

const TIME_DATES = ['2026-05-25', '2026-05-26', '2026-05-27', '2026-05-28', '2026-05-29']
const ACTIVE_FOR_TIME = EMPLOYEES.filter((e) => e.status === 'active').slice(0, 12)

function buildTimeEntries(): TimeEntry[] {
  const out: TimeEntry[] = []
  let id = 1
  let bank = 0
  for (const emp of ACTIVE_FOR_TIME) {
    bank = (emp.id % 5) - 2 // seed a small starting balance
    TIME_DATES.forEach((date, i) => {
      const roll = (emp.id + i) % 7
      let status: TimeEntry['status'] = 'present'
      let clockIn: string | null = '09:00'
      let clockOut: string | null = '18:00'
      let lateMinutes = 0
      let workedHours = 8
      if (roll === 0) {
        status = 'absent'
        clockIn = null
        clockOut = null
        workedHours = 0
        bank -= 8
      } else if (roll === 1) {
        status = 'late'
        clockIn = '09:35'
        lateMinutes = 35
        workedHours = 7.4
        bank -= 0.6
      } else if (roll === 2) {
        status = 'remote'
        clockIn = '08:45'
        clockOut = '18:15'
        workedHours = 8.5
        bank += 0.5
      } else {
        bank += 0
      }
      out.push({
        id: id++,
        employeeId: emp.id,
        date,
        clockIn,
        clockOut,
        lateMinutes,
        workedHours,
        balance: Math.round(bank * 10) / 10,
        status,
      })
    })
  }
  return out
}

export const TIME_ENTRIES: TimeEntry[] = buildTimeEntries()

// ---- Leave requests (~10) -----------------------------------------------

export const LEAVE_REQUESTS: LeaveRequest[] = [
  { id: 1, employeeId: 4, type: 'vacation', from: '2026-06-02', to: '2026-06-16', days: 15, status: 'approved', reason: 'Férias programadas', requestedAt: '2026-05-02' },
  { id: 2, employeeId: 14, type: 'vacation', from: '2026-05-26', to: '2026-06-09', days: 15, status: 'approved', reason: 'Descanso anual', requestedAt: '2026-04-20' },
  { id: 3, employeeId: 10, type: 'sick', from: '2026-05-20', to: '2026-05-30', days: 11, status: 'approved', reason: 'Atestado médico', requestedAt: '2026-05-19' },
  { id: 4, employeeId: 3, type: 'remote', from: '2026-06-03', to: '2026-06-03', days: 1, status: 'pending', reason: 'Trabalho remoto pontual', requestedAt: '2026-05-28' },
  { id: 5, employeeId: 8, type: 'personal', from: '2026-06-05', to: '2026-06-05', days: 1, status: 'pending', reason: 'Compromisso pessoal', requestedAt: '2026-05-27' },
  { id: 6, employeeId: 13, type: 'vacation', from: '2026-07-01', to: '2026-07-10', days: 10, status: 'pending', reason: 'Viagem em família', requestedAt: '2026-05-29' },
  { id: 7, employeeId: 9, type: 'sick', from: '2026-05-29', to: '2026-05-29', days: 1, status: 'pending', reason: 'Consulta médica', requestedAt: '2026-05-29' },
  { id: 8, employeeId: 20, type: 'personal', from: '2026-06-12', to: '2026-06-12', days: 1, status: 'pending', reason: 'Mudança de residência', requestedAt: '2026-05-26' },
  { id: 9, employeeId: 15, type: 'maternity', from: '2026-08-01', to: '2027-01-28', days: 180, status: 'approved', reason: 'Licença-maternidade', requestedAt: '2026-05-10' },
  { id: 10, employeeId: 21, type: 'vacation', from: '2026-06-20', to: '2026-07-04', days: 15, status: 'rejected', reason: 'Conflito com fechamento trimestral', requestedAt: '2026-05-15' },
]

// ---- Payslips -----------------------------------------------------------

function buildPayslip(id: number, emp: Employee, period: string): Payslip {
  const gross = emp.salary
  const inss = Math.round(gross * 0.11)
  const irrf = Math.round(gross * 0.075)
  const transport = emp.contract === 'clt' ? Math.round(gross * 0.06) : 0
  const benefits = Math.round(gross * 0.04)
  const bonus = emp.id % 4 === 0 ? Math.round(gross * 0.1) : 0
  const earnings: Payslip['earnings'] = [
    { labelKey: 'baseSalary', amount: gross },
    { labelKey: 'benefits', amount: benefits },
  ]
  if (bonus) earnings.push({ labelKey: 'bonus', amount: bonus })
  const deductions: Payslip['deductions'] = [
    { labelKey: 'inss', amount: inss },
    { labelKey: 'irrf', amount: irrf },
  ]
  if (transport) deductions.push({ labelKey: 'transport', amount: transport })
  const totalEarn = earnings.reduce((s, e) => s + e.amount, 0)
  const totalDed = deductions.reduce((s, e) => s + e.amount, 0)
  return { id, employeeId: emp.id, period, gross, earnings, deductions, net: totalEarn - totalDed }
}

export const PAYSLIPS: Payslip[] = (() => {
  const out: Payslip[] = []
  let id = 1
  const periods = ['2026-05', '2026-04', '2026-03']
  const active = EMPLOYEES.filter((e) => e.status !== 'terminated')
  for (const period of periods) {
    for (const emp of active) out.push(buildPayslip(id++, emp, period))
  }
  return out
})()

// ---- Dashboard series ---------------------------------------------------

export const DASHBOARD_SERIES: DashboardSeries = {
  categories: ['Dez', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai'],
  headcount: [18, 19, 20, 21, 23, 24],
  hires: [1, 2, 1, 2, 3, 2],
  terminations: [0, 1, 0, 1, 1, 1],
}

// ---- Misc ---------------------------------------------------------------

export const COMPANY = {
  name: 'Nimbus',
  legalName: 'Nimbus Tecnologia Ltda.',
  cnpj: '12.345.678/0001-90',
  founded: 2018,
  city: 'São Paulo, SP',
}

export const TESTIMONIALS = [
  { id: 1, employeeId: 3, quoteKey: 't1' },
  { id: 2, employeeId: 7, quoteKey: 't2' },
  { id: 3, employeeId: 12, quoteKey: 't3' },
]
