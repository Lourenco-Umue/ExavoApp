import React, { useState } from 'react';
import {
  ArrowBigUp,
  Flag,
  MessageSquare,
  Plus,
  Send,
  Share2,
} from 'lucide-react';
import {
  CommunityPost,
  MobileScreenId,
  OtherStudentProfile,
  StudentProfileState,
} from '../../../data/types';
import {
  CategoryChip,
  InputField,
  PrimaryButton,
  ProfileCard,
  SecondaryButton,
} from '../../ui/ReusableKit';

interface CommunityProps {
  screen: MobileScreenId;
  posts: CommunityPost[];
  setPosts: React.Dispatch<React.SetStateAction<CommunityPost[]>>;
  students: OtherStudentProfile[];
  selectedPostId: string;
  setSelectedPostId: (id: string) => void;
  selectedStudentId: string;
  setSelectedStudentId: (id: string) => void;
  profile: StudentProfileState;
  navigate: (screen: MobileScreenId) => void;
  showToast: (msg: string) => void;
}

export function CommunityScreens({
  screen,
  posts,
  setPosts,
  students,
  selectedPostId,
  setSelectedPostId,
  selectedStudentId,
  setSelectedStudentId,
  profile,
  navigate,
  showToast,
}: CommunityProps) {
  const [topicFilter, setTopicFilter] = useState('Todas');
  const [upvotedIds, setUpvotedIds] = useState<string[]>([]);
  const [followedIds, setFollowedIds] = useState<string[]>(['st-edmilson']);
  const [replyText, setReplyText] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Cálculo Diferencial e Integral I');
  const [newTopic, setNewTopic] = useState<CommunityPost['topic']>('Dúvida');
  const [newBody, setNewBody] = useState('');

  const activePost = posts.find((p) => p.id === selectedPostId) || posts[0];
  const activeStudent = students.find((s) => s.id === selectedStudentId) || students[0];

  const toggleUpvote = (postId: string) => {
    const already = upvotedIds.includes(postId);
    setUpvotedIds((prev) =>
      already ? prev.filter((id) => id !== postId) : [...prev, postId]
    );
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, upvotes: p.upvotes + (already ? -1 : 1) }
          : p
      )
    );
  };

  // 48. Comunidade académica & 49. Publicações
  if (screen === 'community' || screen === 'posts') {
    const topics = ['Todas', 'Dúvida', 'Resolução', 'Dica de Estudo', 'Recurso'];
    const filtered =
      topicFilter === 'Todas'
        ? posts
        : posts.filter((p) => p.topic === topicFilter);

    return (
      <div className="p-4 space-y-4 pb-8">
        {screen === 'community' && (
          <div className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
                Tem uma dúvida académica?
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Partilha com estudantes de Angola.
              </p>
            </div>
            <PrimaryButton size="sm" onClick={() => navigate('create-post')}>
              <Plus size={14} />
              <span>Publicar</span>
            </PrimaryButton>
          </div>
        )}

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {topics.map((t) => (
            <CategoryChip
              key={t}
              label={t}
              active={topicFilter === t}
              onClick={() => setTopicFilter(t)}
            />
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map((post) => {
            const up = upvotedIds.includes(post.id);
            return (
              <article
                key={post.id}
                className="p-4 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStudentId(post.authorId);
                      navigate('student-profile');
                    }}
                    className="flex items-center gap-2 text-left cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#0E4D8B]/10 dark:bg-[#4A90D9]/15 text-[#0E4D8B] dark:text-[#66A6E6] text-[11px] font-bold flex items-center justify-center">
                      {post.authorInitials}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        {post.authorName}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {post.authorUniversity} · {post.createdAt}
                      </p>
                    </div>
                  </button>
                  <span className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
                    {post.topic}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPostId(post.id);
                    navigate('post-detail');
                  }}
                  className="block text-left cursor-pointer space-y-1"
                >
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {post.content}
                  </p>
                </button>

                <div className="pt-1 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleUpvote(post.id)}
                      className={`inline-flex items-center gap-1 text-xs font-medium cursor-pointer tabular-nums ${
                        up
                          ? 'text-[#0E4D8B] dark:text-[#66A6E6]'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <ArrowBigUp size={16} fill={up ? 'currentColor' : 'none'} />
                      <span>{post.upvotes}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPostId(post.id);
                        navigate('discussions');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 cursor-pointer tabular-nums"
                    >
                      <MessageSquare size={14} />
                      <span>{post.comments.length}</span>
                    </button>
                  </div>
                  <span className="text-[11px] text-slate-400 truncate max-w-[140px]">
                    {post.subjectName}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {screen === 'community' && (
          <section className="space-y-2.5">
            <h3 className="text-sm font-display font-semibold">Estudantes ativos</h3>
            {students.map((st) => (
              <ProfileCard
                key={st.id}
                student={st}
                isFollowing={followedIds.includes(st.id)}
                onToggleFollow={() => {
                  setFollowedIds((prev) =>
                    prev.includes(st.id)
                      ? prev.filter((id) => id !== st.id)
                      : [...prev, st.id]
                  );
                }}
                onClick={() => {
                  setSelectedStudentId(st.id);
                  navigate('student-profile');
                }}
              />
            ))}
          </section>
        )}
      </div>
    );
  }

  // 50. Detalhes de uma publicação
  if (screen === 'post-detail') {
    const up = upvotedIds.includes(activePost.id);
    return (
      <div className="p-4 space-y-5">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setSelectedStudentId(activePost.authorId);
                navigate('student-profile');
              }}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-[#0E4D8B]/10 dark:bg-[#4A90D9]/15 text-[#0E4D8B] dark:text-[#66A6E6] font-bold text-xs flex items-center justify-center">
                {activePost.authorInitials}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {activePost.authorName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activePost.authorCourse} · {activePost.authorUniversity} · {activePost.createdAt}
                </p>
              </div>
            </button>
          </div>

          <p className="text-xs font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
            {activePost.topic} · {activePost.subjectName}
          </p>
          <h1 className="text-lg font-display font-bold text-slate-900 dark:text-white leading-snug">
            {activePost.title}
          </h1>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {activePost.content}
          </p>
        </div>

        <div className="flex items-center gap-2 border-y border-slate-200 dark:border-slate-800 py-2.5">
          <button
            type="button"
            onClick={() => toggleUpvote(activePost.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer tabular-nums ${
              up
                ? 'bg-[#EFF6FC] dark:bg-[#13253A] text-[#0E4D8B] dark:text-[#66A6E6]'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ArrowBigUp size={16} fill={up ? 'currentColor' : 'none'} />
            <span>Útil ({activePost.upvotes})</span>
          </button>
          <button
            type="button"
            onClick={() => showToast('Link da publicação copiado (demo).')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Share2 size={14} />
            <span>Partilhar</span>
          </button>
          <button
            type="button"
            onClick={() => showToast('Denúncia encaminhada para moderação (demo).')}
            className="ml-auto px-2 py-1.5 rounded-lg text-xs text-slate-500 hover:text-red-600 flex items-center gap-1 cursor-pointer"
          >
            <Flag size={13} />
          </button>
        </div>

        <PrimaryButton fullWidth onClick={() => navigate('discussions')}>
          Ver e responder comentários ({activePost.comments.length})
        </PrimaryButton>
      </div>
    );
  }

  // 51. Discussões e comentários
  if (screen === 'discussions') {
    const handleReply = (e: React.FormEvent) => {
      e.preventDefault();
      if (!replyText.trim()) return;
      const initials = profile.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
      setPosts((prev) =>
        prev.map((p) =>
          p.id === activePost.id
            ? {
                ...p,
                comments: [
                  ...p.comments,
                  {
                    id: `cm-${Date.now()}`,
                    authorName: profile.name,
                    authorInitials: initials,
                    authorUniversity: 'UAN',
                    createdAt: 'Agora mesmo',
                    content: replyText.trim(),
                    helpfulCount: 1,
                  },
                ],
              }
            : p
        )
      );
      setReplyText('');
      showToast('Comentário publicado.');
    };

    return (
      <div className="min-h-full flex flex-col justify-between p-4 gap-4">
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-[#111A26] text-xs">
            <p className="font-semibold text-slate-900 dark:text-white line-clamp-1">
              {activePost.title}
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {activePost.comments.length} resposta{activePost.comments.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="space-y-2.5">
            {activePost.comments.map((cm) => (
              <div
                key={cm.id}
                className="p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {cm.authorName} · {cm.authorUniversity}
                  </span>
                  <span className="text-[11px] text-slate-400">{cm.createdAt}</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {cm.content}
                </p>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleReply} className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Escreve a tua resposta..."
            className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0E4D8B]"
          />
          <PrimaryButton type="submit" aria-label="Enviar comentário">
            <Send size={15} />
          </PrimaryButton>
        </form>
      </div>
    );
  }

  // 52. Criar publicação
  if (screen === 'create-post') {
    return (
      <div className="p-4 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTitle.trim() || !newBody.trim()) return;
            const initials = profile.name
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')
              .toUpperCase();
            const created: CommunityPost = {
              id: `post-${Date.now()}`,
              authorId: 'st-edmilson',
              authorName: profile.name,
              authorInitials: initials,
              authorCourse: 'Eng. Informática',
              authorUniversity: 'UAN',
              createdAt: 'Agora mesmo',
              topic: newTopic,
              title: newTitle.trim(),
              content: newBody.trim(),
              subjectName: newSubject,
              upvotes: 1,
              comments: [],
            };
            setPosts((prev) => [created, ...prev]);
            setSelectedPostId(created.id);
            showToast('Publicação adicionada à comunidade.');
            navigate('community');
          }}
          className="space-y-3.5"
        >
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {(['Dúvida', 'Resolução', 'Dica de Estudo', 'Recurso'] as const).map((tp) => (
              <CategoryChip
                key={tp}
                label={tp}
                active={newTopic === tp}
                onClick={() => setNewTopic(tp)}
              />
            ))}
          </div>

          <InputField
            label="Título da publicação"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Ex.: Dúvida na derivada implícita da prova de 2024"
            required
          />

          <InputField
            label="Disciplina relacionada"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
          />

          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Descrição
            </span>
            <textarea
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              rows={4}
              placeholder="Explica o teu raciocínio ou partilha a dica de estudo..."
              required
              className="w-full p-3 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0E4D8B] resize-none"
            />
          </label>

          <PrimaryButton type="submit" fullWidth size="lg">
            Publicar na comunidade
          </PrimaryButton>
          <SecondaryButton
            type="button"
            fullWidth
            onClick={() => navigate('community')}
          >
            Cancelar
          </SecondaryButton>
        </form>
      </div>
    );
  }

  // 53. Perfil de outro estudante
  const isFollowing = followedIds.includes(activeStudent.id);
  const studentPosts = posts.filter((p) => p.authorId === activeStudent.id);
  return (
    <div className="p-4 space-y-5">
      <div className="p-5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 flex flex-col items-center text-center space-y-2.5">
        <div className="w-16 h-16 rounded-full bg-[#0E4D8B]/10 dark:bg-[#4A90D9]/15 text-[#0E4D8B] dark:text-[#66A6E6] font-display font-bold text-lg flex items-center justify-center">
          {activeStudent.initials}
        </div>
        <div>
          <h1 className="text-lg font-display font-bold text-slate-900 dark:text-white">
            {activeStudent.name}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {activeStudent.course} · {activeStudent.university} · {activeStudent.year}
          </p>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-xs">
          {activeStudent.bio}
        </p>

        <div className="grid grid-cols-3 gap-4 w-full pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-base font-display font-bold tabular-nums">{activeStudent.sharedDocs}</p>
            <p className="text-[11px] text-slate-500">Materiais</p>
          </div>
          <div>
            <p className="text-base font-display font-bold tabular-nums">{activeStudent.helpfulAnswers}</p>
            <p className="text-[11px] text-slate-500">Ajudas</p>
          </div>
          <div>
            <p className="text-base font-display font-bold tabular-nums">{activeStudent.followers}</p>
            <p className="text-[11px] text-slate-500">Seguidores</p>
          </div>
        </div>

        <PrimaryButton
          fullWidth
          onClick={() => {
            setFollowedIds((prev) =>
              isFollowing
                ? prev.filter((id) => id !== activeStudent.id)
                : [...prev, activeStudent.id]
            );
            showToast(
              isFollowing
                ? `Deixou de seguir ${activeStudent.name}`
                : `A seguir ${activeStudent.name}`
            );
          }}
        >
          {isFollowing ? 'A seguir' : 'Seguir estudante'}
        </PrimaryButton>
      </div>

      <section className="space-y-2.5">
        <h2 className="text-sm font-display font-semibold">Publicações recentes</h2>
        {(studentPosts.length ? studentPosts : posts.slice(0, 1)).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setSelectedPostId(p.id);
              navigate('post-detail');
            }}
            className="w-full p-3.5 rounded-xl bg-white dark:bg-[#111A26] border border-slate-200 dark:border-slate-800 text-left cursor-pointer"
          >
            <p className="text-[11px] font-medium text-[#0E4D8B] dark:text-[#66A6E6]">
              {p.topic} · {p.createdAt}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              {p.title}
            </p>
          </button>
        ))}
      </section>
    </div>
  );
}
