import {
  ShoppingBag,
  ClipboardList,
  CreditCard,
  BarChart2,
  Play,
  Check,
  AlertTriangle,
  ArrowRight,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen overflow-y-auto bg-white font-sans text-gray-900 scroll-smooth selection:bg-green-100 selection:text-green-900">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-gray-100 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 cursor-pointer">
              <span className="text-xl">🌸</span>
              <span className="font-bold text-xl tracking-tight text-green-600">Florexpress</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#como-funciona" className="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">Como funciona</a>
              <a href="#preco" className="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">Preço</a>
              <a href="#contato" className="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">Contato</a>
            </div>
            <div className="hidden md:flex items-center">
              <Button className="bg-green-600 hover:bg-green-700 text-white rounded-full px-6 font-medium shadow-sm transition-all hover:shadow-md cursor-pointer">
                Começar agora
              </Button>
            </div>
            <button
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Abrir menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-3">
            <a href="#como-funciona" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-gray-600 hover:text-green-600 py-2">Como funciona</a>
            <a href="#preco" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-gray-600 hover:text-green-600 py-2">Preço</a>
            <a href="#contato" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-gray-600 hover:text-green-600 py-2">Contato</a>
            <Button className="w-full bg-green-600 hover:bg-green-700 text-white rounded-full font-medium cursor-pointer">
              Começar agora
            </Button>
          </div>
        )}
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-green-50/50 to-white -z-10" />
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[600px] h-[600px] bg-green-100 rounded-full blur-[100px] opacity-60 -z-10" />
        <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[500px] h-[500px] bg-green-50 rounded-full blur-[80px] opacity-60 -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="inline-flex items-center rounded-full border border-green-200 bg-green-50 px-3 py-1 text-sm font-medium text-green-800 mb-4">
              <span className="flex h-2 w-2 rounded-full bg-green-600 mr-2"></span>
              Sistema de gestão para floriculturas
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 leading-[1.1]">
              Organize os pedidos da sua floricultura que chegam pelo WhatsApp.
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto">
              Com o Florexpress, seus clientes escolhem o arranjo, preenchem os dados de entrega e o pedido já chega organizado para você preparar.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white rounded-full px-8 h-14 text-base font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 cursor-pointer"
                onClick={() => document.getElementById("como-funciona")?.scrollIntoView({ behavior: "smooth" })}
              >
                Ver como funciona
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto rounded-full px-8 h-14 text-base font-semibold border-2 border-gray-200 hover:border-green-600 hover:text-green-700 hover:bg-green-50 transition-all cursor-pointer"
                onClick={() => window.open("https://wa.me/", "_blank")}
              >
                Falar no WhatsApp
              </Button>
            </div>
          </div>

          {/* Hero Visual Mockup */}
          <div className="mt-20 relative max-w-5xl mx-auto">
            <div className="relative rounded-2xl md:rounded-[2rem] border border-gray-200/50 bg-white/50 p-2 md:p-4 backdrop-blur-xl shadow-2xl shadow-green-900/10 transition-transform duration-700 hover:scale-[1.01]">
              <div className="absolute -top-4 -right-4 text-6xl drop-shadow-xl" style={{ animation: "bounce 3s infinite" }}>💐</div>
              <div className="absolute -bottom-6 -left-6 text-6xl drop-shadow-xl" style={{ animation: "bounce 4s infinite 0.5s" }}>🌹</div>
              <div className="rounded-xl md:rounded-[1.5rem] overflow-hidden bg-gray-50 border border-gray-100 aspect-[16/9] flex flex-col relative">
                <div className="h-12 border-b border-gray-100 bg-white flex items-center px-4 gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <div className="mx-auto bg-gray-50 rounded-md h-6 w-1/3 flex items-center justify-center border border-gray-100">
                    <span className="text-[10px] text-gray-400 font-mono">florexpress.com/sua-loja</span>
                  </div>
                </div>
                <div className="flex-1 flex p-6 gap-6 bg-gray-50/50">
                  <div className="w-48 bg-white rounded-xl shadow-sm border border-gray-100 p-4 hidden sm:block">
                    <div className="h-4 w-24 bg-gray-200 rounded mb-6" />
                    <div className="space-y-3">
                      <div className="h-8 w-full bg-green-50 rounded-lg flex items-center px-3 gap-2 border border-green-100">
                        <div className="w-4 h-4 rounded bg-green-200" />
                        <div className="h-2 w-16 bg-green-600 rounded" />
                      </div>
                      <div className="h-8 w-full bg-gray-50 rounded-lg flex items-center px-3 gap-2">
                        <div className="w-4 h-4 rounded bg-gray-200" />
                        <div className="h-2 w-20 bg-gray-300 rounded" />
                      </div>
                      <div className="h-8 w-full bg-gray-50 rounded-lg flex items-center px-3 gap-2">
                        <div className="w-4 h-4 rounded bg-gray-200" />
                        <div className="h-2 w-14 bg-gray-300 rounded" />
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col gap-4">
                    <div className="flex justify-between items-center">
                      <div className="h-6 w-32 bg-gray-200 rounded-md" />
                      <div className="h-8 w-24 bg-green-600 rounded-lg" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {[{ emoji: "🌻" }, { emoji: "🌷" }, { emoji: "🌺" }].map((item, i) => (
                        <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 flex flex-col gap-3">
                          <div className="aspect-square rounded-lg bg-green-50 flex items-center justify-center text-4xl border border-green-100/50">
                            {item.emoji}
                          </div>
                          <div className="space-y-2">
                            <div className="h-3 w-3/4 bg-gray-200 rounded" />
                            <div className="h-4 w-1/2 bg-green-600 rounded" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM SECTION */}
      <section className="py-24 bg-[#f0fdf4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Como a maioria das floriculturas vende hoje
            </h2>
          </div>
          <div className="max-w-4xl mx-auto grid sm:grid-cols-2 gap-6">
            {[
              "Pedidos chegam pelo WhatsApp e ficam perdidos",
              "Informações ficam espalhadas nas conversas",
              "Endereço, data e mensagem precisam ser anotados manualmente",
              "Alto risco de erro ou esquecimento no preparo",
            ].map((problem, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-red-100 flex gap-4 items-start transition-transform hover:-translate-y-1">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
                <p className="text-gray-700 font-medium text-lg leading-snug">{problem}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOLUTION SECTION */}
      <section id="como-funciona" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Com o Florexpress
            </h2>
            <p className="text-lg text-gray-600">Um processo simples, rápido e organizado para você e seus clientes.</p>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative">
              <div className="hidden md:block absolute top-10 left-0 w-full h-0.5 bg-green-100 z-0" />
              {[
                { step: 1, title: "Cliente escolhe o produto", icon: "🛒" },
                { step: 2, title: "Informa data e endereço", icon: "📍" },
                { step: 3, title: "Adiciona mensagem", icon: "💌" },
                { step: 4, title: "Envia comprovante (Taxa 0)", icon: "🧾" },
              ].map((item) => (
                <div key={item.step} className="relative z-10 flex flex-col items-center gap-4 w-full md:w-1/4">
                  <div className="w-20 h-20 rounded-2xl bg-white border-2 border-green-100 shadow-xl shadow-green-900/5 flex items-center justify-center text-3xl">
                    {item.icon}
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-bold text-green-600 mb-1">Passo {item.step}</div>
                    <h3 className="text-gray-900 font-medium">{item.title}</h3>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-20 pt-10 border-t border-gray-100 text-center">
              <div className="inline-flex items-center gap-3 bg-green-50 border border-green-200 rounded-full px-6 py-3 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white">
                  <Check className="w-5 h-5" />
                </div>
                <span className="text-xl font-semibold text-green-900">
                  E você recebe tudo organizado no painel
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-24 bg-[#f0fdf4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Tudo que você precisa
            </h2>
            <p className="text-lg text-gray-600">Ferramentas pensadas exclusivamente para a rotina de uma floricultura.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: ShoppingBag, title: "Catálogo online", desc: "Mostre seus arranjos em uma página simples e bonita." },
              { icon: ClipboardList, title: "Pedidos organizados", desc: "Receba todos os pedidos com data, endereço e mensagem já preenchidos." },
              { icon: CreditCard, title: "Comprovante de pagamento", desc: "O cliente pode anexar o comprovante diretamente no pedido." },
              { icon: BarChart2, title: "Controle de pedidos", desc: "Acompanhe pedidos pendentes, pagos, preparando e entregues." },
            ].map((feat, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 shadow-sm border border-green-50 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center mb-6">
                  <feat.icon className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feat.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SYSTEM PREVIEW SECTION */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Veja como o sistema funciona
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            <div className="group rounded-3xl border border-gray-100 bg-gray-50 overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className="p-6 pb-0">
                <h3 className="text-xl font-semibold mb-2">Catálogo de flores</h3>
                <p className="text-gray-500 mb-6">Uma vitrine elegante para seus arranjos.</p>
              </div>
              <div className="px-6 pb-6 h-64 overflow-hidden relative">
                <div className="absolute inset-x-6 top-0 bottom-6 bg-white rounded-xl shadow-sm border border-gray-100 p-4 transform group-hover:-translate-y-2 transition-transform duration-500">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="aspect-square bg-green-50 rounded-lg flex items-center justify-center text-4xl">🌸</div>
                    <div className="aspect-square bg-pink-50 rounded-lg flex items-center justify-center text-4xl">🌺</div>
                    <div className="aspect-square bg-yellow-50 rounded-lg flex items-center justify-center text-4xl">🌻</div>
                    <div className="aspect-square bg-rose-50 rounded-lg flex items-center justify-center text-4xl">🌹</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="group rounded-3xl border border-gray-100 bg-gray-50 overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className="p-6 pb-0">
                <h3 className="text-xl font-semibold mb-2">Página de pedido</h3>
                <p className="text-gray-500 mb-6">Formulário inteligente para o cliente preencher tudo.</p>
              </div>
              <div className="px-6 pb-6 h-64 overflow-hidden relative">
                <div className="absolute inset-x-6 top-0 bottom-6 bg-white rounded-xl shadow-sm border border-gray-100 p-4 transform group-hover:-translate-y-2 transition-transform duration-500 space-y-3">
                  <div className="h-4 w-1/3 bg-gray-200 rounded" />
                  <div className="h-10 w-full bg-gray-50 rounded border border-gray-100" />
                  <div className="h-4 w-1/4 bg-gray-200 rounded mt-4" />
                  <div className="h-20 w-full bg-gray-50 rounded border border-gray-100" />
                  <div className="h-10 w-full bg-green-600 rounded mt-2" />
                </div>
              </div>
            </div>

            <div className="group rounded-3xl border border-gray-100 bg-gray-50 overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className="p-6 pb-0">
                <h3 className="text-xl font-semibold mb-2">Painel de pedidos</h3>
                <p className="text-gray-500 mb-6">Kanban simples para você não perder nada.</p>
              </div>
              <div className="px-6 pb-6 h-64 overflow-hidden relative">
                <div className="absolute inset-x-6 top-0 bottom-6 bg-white rounded-xl shadow-sm border border-gray-100 p-4 transform group-hover:-translate-y-2 transition-transform duration-500 flex gap-4 overflow-hidden">
                  <div className="w-1/3 flex flex-col gap-2">
                    <div className="h-6 w-full bg-amber-100 rounded" />
                    <div className="h-24 w-full bg-gray-50 border border-gray-100 rounded" />
                    <div className="h-24 w-full bg-gray-50 border border-gray-100 rounded" />
                  </div>
                  <div className="w-1/3 flex flex-col gap-2">
                    <div className="h-6 w-full bg-blue-100 rounded" />
                    <div className="h-24 w-full bg-gray-50 border border-gray-100 rounded" />
                  </div>
                  <div className="w-1/3 flex flex-col gap-2">
                    <div className="h-6 w-full bg-green-100 rounded" />
                  </div>
                </div>
              </div>
            </div>

            <div className="group rounded-3xl border border-gray-100 bg-gray-50 overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className="p-6 pb-0">
                <h3 className="text-xl font-semibold mb-2">Gestão de estoque</h3>
                <p className="text-gray-500 mb-6">Saiba exatamente o que está vendendo mais.</p>
              </div>
              <div className="px-6 pb-6 h-64 overflow-hidden relative">
                <div className="absolute inset-x-6 top-0 bottom-6 bg-white rounded-xl shadow-sm border border-gray-100 p-4 transform group-hover:-translate-y-2 transition-transform duration-500 flex flex-col justify-end gap-2">
                  <div className="flex items-end justify-between h-32 px-4 gap-2 border-b border-gray-100 pb-2">
                    <div className="w-full bg-green-200 rounded-t h-[40%]" />
                    <div className="w-full bg-green-400 rounded-t h-[70%]" />
                    <div className="w-full bg-green-300 rounded-t h-[50%]" />
                    <div className="w-full bg-green-600 rounded-t h-[90%]" />
                    <div className="w-full bg-green-500 rounded-t h-[80%]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO SECTION */}
      <section className="py-24 bg-[#f0fdf4]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Veja o Florexpress em ação
          </h2>
          <p className="text-lg text-gray-600 mb-12">Demonstração completa do sistema</p>

          <div className="aspect-[16/9] bg-gray-900 rounded-3xl shadow-2xl overflow-hidden relative group cursor-pointer mb-12">
            <div className="absolute inset-0 bg-gradient-to-tr from-green-900/40 to-transparent opacity-50" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center shadow-lg shadow-green-900/50 transform group-hover:scale-110 transition-transform duration-300">
                <Play className="w-8 h-8 text-white ml-1 fill-current" />
              </div>
            </div>
            <div className="absolute bottom-4 left-4 right-4 h-1 bg-white/20 rounded-full overflow-hidden">
              <div className="w-1/3 h-full bg-green-500 rounded-full" />
            </div>
          </div>

          <Button
            size="lg"
            className="bg-green-600 hover:bg-green-700 text-white rounded-full px-8 h-14 text-lg font-semibold shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            Quero testar o Florexpress
          </Button>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="preco" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Preço simples
            </h2>
            <p className="text-lg text-gray-600">Sem taxas escondidas. Cancele quando quiser.</p>
          </div>

          <div className="max-w-md mx-auto">
            <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden transition-all hover:-translate-y-2">
              <div className="absolute top-0 inset-x-0 h-2 bg-green-600" />
              <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">Florexpress</h3>
                    <p className="text-gray-500 mt-1 text-sm">Plano único e completo</p>
                  </div>
                  <div className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                    Teste grátis por 7 dias
                  </div>
                </div>

                <div className="mb-6 flex items-baseline text-gray-900">
                  <span className="text-5xl font-extrabold tracking-tight">R$ 39,90</span>
                  <span className="ml-1 text-xl font-medium text-gray-500">/mês</span>
                </div>

                <p className="text-green-700 font-medium mb-8 bg-green-50 p-3 rounded-lg text-center text-sm border border-green-100">
                  Menos que o valor de um arranjo por mês.
                </p>

                <ul className="space-y-4 mb-8">
                  {[
                    "Catálogo online para sua floricultura",
                    "Pedidos organizados",
                    "Envio de comprovante de pagamento",
                    "Painel de pedidos",
                    "Controle de estoque",
                  ].map((feature, i) => (
                    <li key={i} className="flex items-start">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                        <Check className="w-3.5 h-3.5 text-green-600 stroke-[3]" />
                      </div>
                      <p className="ml-3 text-gray-600">{feature}</p>
                    </li>
                  ))}
                </ul>

                <Button className="w-full bg-green-600 hover:bg-green-700 text-white rounded-xl h-14 text-lg font-bold shadow-md transition-all cursor-pointer">
                  Criar meu catálogo
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA SECTION */}
      <section className="py-20 bg-green-600 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-white rounded-full blur-[100px]" />
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-green-300 rounded-full blur-[120px]" />
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
            Comece a organizar os pedidos da sua floricultura.
          </h2>
          <p className="text-xl text-green-100 mb-10 max-w-2xl mx-auto">
            Crie seu catálogo online e facilite os pedidos que chegam pelo WhatsApp hoje mesmo.
          </p>
          <Button
            size="lg"
            className="bg-white text-green-700 hover:bg-gray-50 rounded-full px-10 h-16 text-lg font-bold shadow-xl transition-all hover:scale-105 cursor-pointer"
          >
            Criar meu catálogo <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="contato" className="bg-gray-900 py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="text-center md:text-left">
              <div className="flex items-center gap-2 justify-center md:justify-start mb-2">
                <span className="text-xl">🌸</span>
                <span className="font-bold text-xl tracking-tight text-white">Florexpress</span>
              </div>
              <p className="text-gray-400 text-sm">
                Sistema de catálogo e pedidos para floriculturas.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-x-8 gap-y-4">
              <a href="#como-funciona" className="text-sm text-gray-400 hover:text-white transition-colors">Como funciona</a>
              <a href="#preco" className="text-sm text-gray-400 hover:text-white transition-colors">Preço</a>
              <a href="#contato" className="text-sm text-gray-400 hover:text-white transition-colors">Contato</a>
              <a href="https://wa.me/" target="_blank" rel="noopener noreferrer" className="text-sm text-gray-400 hover:text-white transition-colors">
                WhatsApp
              </a>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-800 text-center md:text-left">
            <p className="text-gray-500 text-xs">
              © 2025 Florexpress. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
