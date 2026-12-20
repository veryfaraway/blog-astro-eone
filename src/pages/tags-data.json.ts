import type { APIRoute } from 'astro';
import { getAllPosts, getPostSlug, type Section } from '../lib/content';

export const GET: APIRoute = async () => {
  const posts = await getAllPosts();

  const payload = posts.map((post) => {
    const section = post.collection as Section;
    const slug = getPostSlug(post.id);
    const lang = post.data.lang;

    return {
      title: post.data.title,
      ...(post.data.description ? { description: post.data.description } : {}),
      date: post.data.date.toISOString(),
      url: lang === 'en' ? `/en/${section}/${slug}/` : `/${section}/${slug}/`,
      section,
      lang,
      tags: post.data.tags ?? [],
      ...(post.data.thumbnail ? { thumbnail: post.data.thumbnail } : {}),
      ...(post.data.draft ? { draft: true } : {}),
    };
  });

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
