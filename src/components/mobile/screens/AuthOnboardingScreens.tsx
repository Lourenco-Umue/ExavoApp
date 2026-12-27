import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  Course,
  MobileScreenId,
  StudentProfileState,
  Subject,
  University,
} from '../../../data/types';
import { ASSETS } from '../../../data/mockData';
import { BrandMark } from '../../ui/BrandMark';
import { InputField, PrimaryButton, SecondaryButton } from '../../ui/ReusableKit';

interface AuthProps {
  screen: MobileScreenId;
  brandName: string;
  universities: University[];
  courses: Course[];
  subjects: Subject[];
  profile: StudentProfileState;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfileState>>;
  navigate: (screen: MobileScreenId) => void;
  showToast: (msg: string) => void;
}

export function AuthOnboardingScreens({
  screen,
  brandName,
  universities,
  courses,
  subjects,
  profile,
  setProfile,
  navigate,
  showToast,
}: AuthProps) {
  const [emailInput, setEmailInput] = useState(profile.email);
  const [nameInput, setNameInput] = useState(profile.name);
  const [password, setPassword] = useState('••••••••');
  const [codeDigits, setCodeDigits] = useState(['4', '8', '2', '0', '9', '5']);
  const [resetSent, setResetSent] = useState(false);

  // 1. Splash Screen
  if (screen === 'splash') {
    return (
      <div className="min-h-full flex flex-col items-center justify-between px-6 py-12 bg-[#0E4D8B] text-white">
        <span className="text-xs font-medium text-white/75 tracking-wide">
          Protótipo académico · Angola
        </span>
        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center mb-5">
            <BrandMark size={48} primaryColor="#FFFFFF" accentColor="#FBBF24" />
          </div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            {brandName}
          </h1>
          <p className="mt-2 text-sm text-white/80 max-w-[240px] leading-relaxed">
            Conhecimento universitário angolano, organizado e acessível.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('welcome')}
          className="w-full min-h-[48px] rounded-xl bg-white text-[#0E4D8B] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <span>Começar</span>
          <ArrowRight size={16} />
        </button>
      </div>
    );
  }

  // 2. Welcome / Apresentação da plataforma
  if (screen === 'welcome') {
    return (
      <div className="min-h-full flex flex-col bg-white dark:bg-[#0B111A]">
        <div className="relative h-64 w-full overflow-hidden bg-slate-900">
          <img
            src={ASSETS.heroCampus}
            alt="Campus universitário em Luanda"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
          <div className="absolute top-4 left-4 flex items-center gap-2 text-white">
            <BrandMark size={26} primaryColor="#FFFFFF" accentColor="#FBBF24" />
            <span className="font-display font-bold text-base">{brandName}</span>
          </div>
          <div className="absolute bottom-4 left-5 right-5 text-white">
            <p className="text-[11px] font-medium text-white/85">
              UAN · UCAN · ISPTEC · UÓR · UMN · UKB
            </p>
            <h1 className="mt-1 text-2xl font-display font-bold leading-tight text-balance">
              A tua biblioteca digital universitária
            </h1>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-between p-5">
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Reúne provas anteriores, exames de admissão resolvidos, sebentas e manuais académicos em PDF de forma clara e organizada.
            </p>
            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#111A26] border border-slate-200 dark:border-slate-800">
                <p className="text-lg font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  4.1k+
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Documentos
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#111A26] border border-slate-200 dark:border-slate-800">
                <p className="text-lg font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  18
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Instituições
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#111A26] border border-slate-200 dark:border-slate-800">
                <p className="text-lg font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  120+
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Simulados
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-6">
            <PrimaryButton fullWidth size="lg" onClick={() => navigate('onboarding')}>
              <span>Conhecer a plataforma</span>
              <ArrowRight size={16} />
            </PrimaryButton>
            <SecondaryButton fullWidth size="lg" onClick={() => navigate('login')}>
              Iniciar sessão
            </SecondaryButton>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="w-full py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#0E4D8B] dark:hover:text-[#66A6E6] cursor-pointer"
            >
              Entrar diretamente na demonstração
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Onboarding personalizado por perfil académico
  if (screen === 'onboarding') {
    const isPreUni = profile.track === 'pre-universitario';
    return (
      <div className="min-h-full flex flex-col justify-between p-5 bg-white dark:bg-[#0B111A] space-y-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Perfil de aprendizagem
            </span>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 cursor-pointer"
            >
              Saltar
            </button>
          </div>

          <div>
            <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white leading-tight">
              Vamos personalizar a tua experiência educacional
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Responde às perguntas abaixo para adaptarmos os dashboards, simulados e biblioteca ao teu momento académico.
            </p>
          </div>

          {/* Question 1 */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              1. Já terminaste o ensino médio?
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Sim, já terminei', value: true },
                { label: 'Ainda a concluir', value: false },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() =>
                    setProfile((prev) => ({ ...prev, finishedHighSchool: opt.value }))
                  }
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                    profile.finishedHighSchool === opt.value
                      ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] dark:border-[#4A90D9] text-[#0E4D8B] dark:text-[#66A6E6]'
                      : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question 2: Track selection */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              2. Qual é o teu momento académico atual?
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  setProfile((prev) => ({ ...prev, track: 'pre-universitario' }))
                }
                className={`w-full p-4 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
                  isPreUni
                    ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] dark:border-[#4A90D9]'
                    : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Pré-Universitário
                  </span>
                  {isPreUni && (
                    <Check size={17} className="text-[#0E4D8B] dark:text-[#66A6E6]" />
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Estou a preparar-me para entrar na universidade e fazer exames de admissão.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  setProfile((prev) => ({ ...prev, track: 'universitario' }))
                }
                className={`w-full p-4 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
                  !isPreUni
                    ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] dark:border-[#4A90D9]'
                    : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Universitário
                  </span>
                  {!isPreUni && (
                    <Check size={17} className="text-[#0E4D8B] dark:text-[#66A6E6]" />
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Já frequento uma universidade e procuro sebentas, frequências e manuais.
                </p>
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <ShieldCheck size={17} className="text-[#0E4D8B] dark:text-[#66A6E6] shrink-0" />
            <span>
              A seguir escolherás a universidade {isPreUni ? 'pretendida' : 'atual'}, o curso e as disciplinas.
            </span>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <PrimaryButton
            fullWidth
            size="lg"
            onClick={() => navigate('select-university')}
          >
            <span>Escolher universidade</span>
            <ArrowRight size={16} />
          </PrimaryButton>
          <SecondaryButton
            fullWidth
            onClick={() => {
              showToast(
                `Perfil definido: ${isPreUni ? 'Pré-Universitário' : 'Universitário'}`
              );
              navigate('home');
            }}
          >
            Ir direto para o dashboard
          </SecondaryButton>
        </div>
      </div>
    );
  }

  // 4. Criar conta
  if (screen === 'register') {
    return (
      <div className="p-5 space-y-5">
        <div>
          <p className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
            Conta de demonstração
          </p>
          <h1 className="mt-1 text-2xl font-display font-bold text-slate-900 dark:text-white">
            Criar conta
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Personaliza a tua biblioteca de acordo com a tua universidade e curso.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setProfile((prev) => ({ ...prev, name: nameInput, email: emailInput }));
            showToast('Código de verificação enviado (demo).');
            navigate('verify-email');
          }}
          className="space-y-3.5"
        >
          <InputField
            label="Nome completo"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Ex.: Nádia Fernandes"
            icon={<User size={16} />}
            required
          />
          <InputField
            label="Email académico ou pessoal"
            type="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="estudante@universidade.ao"
            icon={<Mail size={16} />}
            required
          />
          <InputField
            label="Palavra-passe"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            helper="Mínimo de 8 caracteres (simulação visual)."
            icon={<Lock size={16} />}
            required
          />

          <div className="pt-2 space-y-2.5">
            <PrimaryButton type="submit" fullWidth size="lg">
              Continuar
            </PrimaryButton>
            <SecondaryButton
              type="button"
              fullWidth
              onClick={() => navigate('login')}
            >
              Já tenho conta
            </SecondaryButton>
          </div>
        </form>
      </div>
    );
  }

  // 5. Iniciar sessão
  if (screen === 'login') {
    return (
      <div className="p-5 space-y-5">
        <div className="pt-2">
          <div className="flex items-center gap-2 mb-4">
            <BrandMark size={28} primaryColor="#0E4D8B" accentColor="#D97706" />
            <span className="font-display font-bold text-slate-900 dark:text-white">
              {brandName}
            </span>
          </div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
            Iniciar sessão
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Bem-vindo de volta. Acede às tuas listas, simulados e PDFs guardados.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            showToast(`Sessão iniciada como ${profile.name}`);
            navigate('home');
          }}
          className="space-y-3.5"
        >
          <InputField
            label="Email"
            type="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            icon={<Mail size={16} />}
            required
          />
          <InputField
            label="Palavra-passe"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={<Lock size={16} />}
            required
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => navigate('forgot-password')}
              className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6] hover:underline cursor-pointer"
            >
              Esqueci a palavra-passe
            </button>
          </div>

          <div className="pt-1 space-y-2.5">
            <PrimaryButton type="submit" fullWidth size="lg">
              Entrar na conta
            </PrimaryButton>
            <SecondaryButton
              type="button"
              fullWidth
              onClick={() => navigate('register')}
            >
              Criar nova conta
            </SecondaryButton>
          </div>
        </form>
      </div>
    );
  }

  // 6. Recuperar palavra-passe
  if (screen === 'forgot-password') {
    return (
      <div className="p-5 space-y-5">
        <div>
          <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            Recuperar palavra-passe
          </h1>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Indica o teu email registado. Enviaremos um link de recuperação simulado.
          </p>
        </div>

        {resetSent ? (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 space-y-2">
            <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
              Email enviado com sucesso
            </p>
            <p className="text-xs text-emerald-800 dark:text-emerald-300">
              Verifique a caixa de entrada de {emailInput} (fluxo demonstrativo).
            </p>
            <div className="pt-2">
              <PrimaryButton fullWidth onClick={() => navigate('login')}>
                Voltar ao login
              </PrimaryButton>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setResetSent(true);
            }}
            className="space-y-4"
          >
            <InputField
              label="Email da conta"
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              icon={<Mail size={16} />}
              required
            />
            <PrimaryButton type="submit" fullWidth size="lg">
              Enviar instruções
            </PrimaryButton>
          </form>
        )}
      </div>
    );
  }

  // 7. Verificação de email
  if (screen === 'verify-email') {
    return (
      <div className="p-5 space-y-6">
        <div>
          <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            Verifica o teu email
          </h1>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Introduz o código de 6 dígitos enviado para{' '}
            <strong className="text-slate-900 dark:text-white">
              {profile.email}
            </strong>
            .
          </p>
        </div>

        <div className="grid grid-cols-6 gap-2">
          {codeDigits.map((digit, idx) => (
            <input
              key={idx}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => {
                const next = [...codeDigits];
                next[idx] = e.target.value.slice(0, 1);
                setCodeDigits(next);
              }}
              aria-label={`Dígito ${idx + 1}`}
              className="h-12 w-full text-center text-lg font-mono font-semibold rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-[#0E4D8B] focus:ring-2 focus:ring-[#0E4D8B]/20"
            />
          ))}
        </div>

        <div className="space-y-2.5">
          <PrimaryButton
            fullWidth
            size="lg"
            onClick={() => {
              showToast('Email verificado com sucesso.');
              navigate('select-university');
            }}
          >
            Confirmar código
          </PrimaryButton>
          <SecondaryButton
            fullWidth
            onClick={() => showToast('Novo código enviado (demo).')}
          >
            Reenviar código
          </SecondaryButton>
        </div>
      </div>
    );
  }

  // 8. Seleção de universidade
  if (screen === 'select-university') {
    return (
      <div className="p-5 space-y-4">
        <div>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Passo 1 de 3
          </p>
          <h1 className="mt-1 text-xl font-display font-bold text-slate-900 dark:text-white">
            Qual é a tua universidade?
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Vamos priorizar provas e manuais da tua instituição.
          </p>
        </div>

        <div className="space-y-2.5">
          {universities.map((u) => {
            const active = profile.universityId === u.id;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => setProfile((prev) => ({ ...prev, universityId: u.id }))}
                className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] dark:border-[#4A90D9]'
                    : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-lg text-white text-xs font-bold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: u.accentColor }}
                >
                  {u.acronym.slice(0, 4)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {u.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {u.city} · {u.type}
                  </p>
                </div>
                {active && (
                  <Check size={18} className="text-[#0E4D8B] dark:text-[#66A6E6] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        <PrimaryButton
          fullWidth
          size="lg"
          onClick={() => navigate('select-course')}
        >
          Continuar para curso
        </PrimaryButton>
      </div>
    );
  }

  // 9. Seleção de curso
  if (screen === 'select-course') {
    const filtered = courses.filter((c) => c.universityId === profile.universityId);
    const list = filtered.length > 0 ? filtered : courses;
    return (
      <div className="p-5 space-y-4">
        <div>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Passo 2 de 3
          </p>
          <h1 className="mt-1 text-xl font-display font-bold text-slate-900 dark:text-white">
            Seleciona o teu curso
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Podes alterar o curso mais tarde nas configurações do perfil.
          </p>
        </div>

        <div className="space-y-2.5">
          {list.map((c) => {
            const active = profile.courseId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setProfile((prev) => ({ ...prev, courseId: c.id }))}
                className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EFF6FC] dark:bg-[#13253A] border-[#0E4D8B] dark:border-[#4A90D9]'
                    : 'bg-white dark:bg-[#111A26] border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {c.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {c.degree} · {c.durationYears} anos
                  </p>
                </div>
                {active && (
                  <Check size={18} className="text-[#0E4D8B] dark:text-[#66A6E6] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        <PrimaryButton
          fullWidth
          size="lg"
          onClick={() => navigate('select-subjects')}
        >
          Escolher disciplinas
        </PrimaryButton>
      </div>
    );
  }

  // 10. Seleção de disciplinas de interesse
  return (
    <div className="p-5 space-y-4">
      <div>
        <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
          Passo 3 de 3
        </p>
        <h1 className="mt-1 text-xl font-display font-bold text-slate-900 dark:text-white">
          Disciplinas de interesse
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Seleciona pelo menos 2 cadeiras para personalizarmos a tua página inicial.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {subjects.map((sub) => {
          const active = profile.selectedSubjectIds.includes(sub.id);
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => {
                setProfile((prev) => ({
                  ...prev,
                  selectedSubjectIds: active
                    ? prev.selectedSubjectIds.filter((id) => id !== sub.id)
                    : [...prev.selectedSubjectIds, sub.id],
                }));
              }}
              className={`px-3.5 py-2.5 min-h-[42px] rounded-xl text-xs font-medium border text-left transition-colors cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-[#0E4D8B] text-white border-[#0E4D8B] dark:bg-[#2F75BA] dark:border-[#2F75BA]'
                  : 'bg-white dark:bg-[#111A26] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
            >
              {active && <Check size={14} />}
              <span>{sub.name}</span>
            </button>
          );
        })}
      </div>

      <div className="pt-4">
        <PrimaryButton
          fullWidth
          size="lg"
          onClick={() => {
            showToast('Perfil académico configurado.');
            navigate('home');
          }}
        >
          Concluir e ir para o Início
        </PrimaryButton>
      </div>
    </div>
  );
}
