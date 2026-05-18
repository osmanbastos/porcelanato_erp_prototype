import React, { useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts'

import dataset from './data/porcelano_demo_dataset_completo.json'

const pages = [
  'Dashboard',
  'Clientes',
  'Produtos',
  'Estoque',
  'Orçamentos',
  'Relatórios'
]

const COLORS = ['#2563eb', '#10b981', '#f59e0b']

function Card({ children, style = {} }: any) {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: 16,
        padding: 24,
        boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
        ...style
      }}
    >
      {children}
    </div>
  )
}

function HoverRow({ children }: { children: React.ReactNode }) {
  const [hovered, setHovered] = React.useState(false)
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: '14px 12px',
        borderBottom: '1px solid #e5e7eb',
        borderLeft: hovered ? '3px solid #2563eb' : '3px solid transparent',
        borderRadius: hovered ? 8 : 0,
        background: hovered ? '#f0f6ff' : 'transparent',
        transform: hovered ? 'translateX(4px)' : 'translateX(0)',
        transition: 'all 0.18s ease',
        cursor: 'pointer'
      }}
    >
      {children}
    </div>
  )
}

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  })
}

export default function App() {
  const [page, setPage] = useState('Dashboard')
  const [search, setSearch] = useState('')

  // Dados do dataset
  const produtos = dataset.produtos || []
  const clientes = dataset.clientes || []
  const orcamentos = dataset.orcamentos || []
  const pedidos = dataset.pedidos_venda || []
  const notas = dataset.notas_fiscais || []
  const movimentacoes = dataset.movimentacoes_estoque || []
  const usuarios = dataset.usuarios || []

  // KPIs
  const totalFaturamento = pedidos.reduce(
    (acc, p) => acc + (p.valor_total || 0),
    0
  )

  const totalProdutos = produtos.length
  const totalClientes = clientes.length
  const totalOrcamentos = orcamentos.length

  const kpis = [
    {
      label: 'Faturamento Total',
      value: formatCurrency(totalFaturamento)
    },
    {
      label: 'Clientes Ativos',
      value: totalClientes.toLocaleString('pt-BR')
    },
    {
      label: 'Produtos Cadastrados',
      value: totalProdutos.toLocaleString('pt-BR')
    },
    {
      label: 'Orçamentos',
      value: totalOrcamentos.toLocaleString('pt-BR')
    }
  ]

  // Faturamento por mês
  const salesData = useMemo(() => {
    const months = [
      'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ]

    const grouped = Array.from({ length: 12 }, (_, index) => ({
      mes: months[index],
      valor: 0
    }))

    pedidos.forEach((pedido) => {
      if (!pedido.data) return
      const month = new Date(pedido.data).getMonth()
      if (month >= 0 && month < 12) {
        grouped[month].valor += pedido.valor_total || 0
      }
    })

    return grouped
  }, [pedidos])

  // Curva ABC por categoria
  const abcData = useMemo(() => {
    const counts: Record<string, number> = {}

    produtos.forEach((produto) => {
      const categoria = produto.categoria || 'Outros'
      counts[categoria] = (counts[categoria] || 0) + 1
    })

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .slice(0, 5)
  }, [produtos])

  // Ranking de usuários (simulado pela quantidade de pedidos por usuário)
  const sellersData = useMemo(() => {
    const counts: Record<number, number> = {}

    pedidos.forEach((pedido) => {
      const userId = pedido.usuario_id
      if (userId) {
        counts[userId] = (counts[userId] || 0) + 1
      }
    })

    return usuarios
      .map((usuario) => ({
        nome: usuario.nome,
        vendas: counts[usuario.id] || 0
      }))
      .sort((a, b) => b.vendas - a.vendas)
      .slice(0, 10)
  }, [pedidos, usuarios])

  // Filtros
  const filteredProdutos = produtos.filter((produto) =>
    `${produto.codigo} ${produto.descricao} ${produto.categoria}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const filteredClientes = clientes.filter((cliente) =>
    `${cliente.razao_social} ${cliente.nome_fantasia} ${cliente.cnpj}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 260,
          background: '#111827',
          color: 'white',
          padding: 24
        }}
      >
        <h1 style={{ marginTop: 0 }}>Porcelano ERP</h1>
        <p style={{ opacity: 0.7 }}>Protótipo Comercial</p>

        {pages.map((p) => (
          <button
            key={p}
            onClick={() => {
              setPage(p)
              setSearch('')
            }}
            style={{
              display: 'block',
              width: '100%',
              margin: '8px 0',
              padding: '12px 16px',
              border: 'none',
              borderRadius: 10,
              background: page === p ? '#2563eb' : 'transparent',
              color: 'white',
              textAlign: 'left',
              cursor: 'pointer'
            }}
          >
            {p}
          </button>
        ))}
      </aside>

      {/* Conteúdo */}
      <main style={{ flex: 1, padding: 24 }}>
        <Card style={{ marginBottom: 24 }}>
          <h2 style={{ margin: '0 0 8px 0' }}>{page}</h2>
          <p style={{ margin: 0, color: '#6b7280' }}>
            Demonstração com dados reais do dataset fictício da Porcelano.
          </p>
        </Card>

        {/* DASHBOARD */}
        {page === 'Dashboard' && (
          <>
            {/* KPIs */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 24,
                marginBottom: 24
              }}
            >
              {kpis.map((kpi) => (
                <Card key={kpi.label}>
                  <div
                    style={{
                      color: '#6b7280',
                      fontSize: 14
                    }}
                  >
                    {kpi.label}
                  </div>
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 'bold',
                      marginTop: 8
                    }}
                  >
                    {kpi.value}
                  </div>
                </Card>
              ))}
            </div>

            {/* Gráficos */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr',
                gap: 24
              }}
            >
              <Card>
                <h3>Faturamento por Mês</h3>
                <div style={{ width: '100%', height: 300 }}>
                  <ResponsiveContainer>
                    <LineChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mes" />
                      <YAxis />
                      <Tooltip
                        formatter={(value: any) =>
                          formatCurrency(Number(value))
                        }
                      />
                      <Line
                        type="monotone"
                        dataKey="valor"
                        stroke="#2563eb"
                        strokeWidth={3}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card>
                <h3>Produtos por Categoria</h3>
                <div style={{ width: '100%', height: 300 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={abcData}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={100}
                        label
                      >
                        {abcData.map((_, index) => (
                          <Cell
                            key={index}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>

            <Card style={{ marginTop: 24 }}>
              <h3>Ranking de Usuários</h3>
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                  <BarChart data={sellersData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="nome" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="vendas" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </>
        )}

        {/* CLIENTES */}
        {page === 'Clientes' && (
          <Card>
            <input
              type="text"
              placeholder="Pesquisar por razão social, nome fantasia ou CNPJ..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: 12,
                marginBottom: 20,
                borderRadius: 8,
                border: '1px solid #d1d5db'
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <h3 style={{ margin: 0 }}>{filteredClientes.length} clientes encontrados</h3>
              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '10px 18px',
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(37,99,235,0.25)'
                }}
              >
                <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Novo Cliente
              </button>
            </div>

            {filteredClientes.slice(0, 20).map((cliente) => (
              <HoverRow key={cliente.id}>
                <strong>{cliente.nome_fantasia}</strong>
                <br />
                {cliente.razao_social}
                <br />
                CNPJ: {cliente.cnpj}
              </HoverRow>
            ))}
          </Card>
        )}

        {/* PRODUTOS */}
        {page === 'Produtos' && (
          <Card>
            <input
              type="text"
              placeholder="Pesquisar por código, descrição ou categoria..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: 12,
                marginBottom: 20,
                borderRadius: 8,
                border: '1px solid #d1d5db'
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <h3 style={{ margin: 0 }}>{filteredProdutos.length} produtos encontrados</h3>
              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '10px 18px',
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(37,99,235,0.25)'
                }}
              >
                <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Novo Produto
              </button>
            </div>

            {filteredProdutos.slice(0, 20).map((produto) => (
              <div
                key={produto.id}
                style={{
                  padding: '12px 0',
                  borderBottom: '1px solid #e5e7eb'
                }}
              >
                <strong>{produto.codigo}</strong> - {produto.descricao}
                <br />
                Categoria: {produto.categoria}
                <br />
                Preço: {formatCurrency(produto.preco_venda || 0)}
              </div>
            ))}
          </Card>
        )}

        {/* ESTOQUE */}
        {page === 'Estoque' && (
          <Card>
            <h3>Resumo de Estoque</h3>
            <p>
              Total de movimentações: {movimentacoes.length.toLocaleString('pt-BR')}
            </p>
            <p>
              Produtos com estoque: {
                produtos.filter((p) => (p.estoque_atual || 0) > 0).length
              }
            </p>
          </Card>
        )}

        {/* ORÇAMENTOS */}
        {page === 'Orçamentos' && (
          <Card>
            <h3>{orcamentos.length} orçamentos cadastrados</h3>
            {orcamentos.slice(0, 20).map((orcamento) => (
              <div
                key={orcamento.id}
                style={{
                  padding: '12px 0',
                  borderBottom: '1px solid #e5e7eb'
                }}
              >
                <strong>{orcamento.numero}</strong>
                <br />
                Status: {orcamento.status}
                <br />
                Valor: {formatCurrency(orcamento.valor_total || 0)}
              </div>
            ))}
          </Card>
        )}

        {/* RELATÓRIOS */}
        {page === 'Relatórios' && (
          <Card>
            <h3>Resumo Executivo</h3>
            <ul>
              <li>Pedidos de venda: {pedidos.length}</li>
              <li>Notas fiscais: {notas.length}</li>
              <li>Usuários cadastrados: {usuarios.length}</li>
              <li>Movimentações de estoque: {movimentacoes.length}</li>
            </ul>
          </Card>
        )}
      </main>
    </div>
  )
}