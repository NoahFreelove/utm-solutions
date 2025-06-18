import PostCard, { type PostCardProps } from './PostCard';
import { useState } from 'react';
import PageController from './PageController';
import PostFilterCategories from './PostFilterCategories';

interface PostListProps {
  posts: PostCardProps[];
  onFormChange: (form: string) => void;
  allow: string[] | undefined;
}

export default function PostList({ posts, onFormChange, allow }: PostListProps) {
  const [pageNum, setPageNum] = useState<number>(0);

    function convertToFriendlyTime(updatedAt: string | undefined): string {
        if(!updatedAt)
            return "?"
        const prefix: string = "Updated ";
        const date = new Date(updatedAt);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));
        if(diffDays < 1)
            return prefix + "Today";
        return prefix + date.toLocaleDateString();
    }

  return (
    <div>
      <div className="mb-10">
        <PostFilterCategories onFormChange={onFormChange} allowCategories={allow} />
      </div>
        {(posts?.length === 0) && (
            <div className="text-center text-gray-500">
                No posts available...
            </div>
        )}
      <div className="space-y-4">
        {posts
          .map((post, key) => (
            <div key={key}>
              {post.type === 'project' ? (
                <PostCard
                  title={post.title}
                  bodyMd={post.bodyMd}
                  type={post.type}
                  needed_strengths={post.needed_strengths}
                  joined={post.joined}
                />
              ) : (
                <PostCard
                  author={post.author}
                  updatedAt={convertToFriendlyTime(post.updatedAt)}
                  title={post.title}
                  bodyMd={post.bodyMd}
                  type={post.type}
                  views={post.views}
                  comments={post.comments}
                  score={post.score}
                />
              )}
            </div>
          ))
          .slice(pageNum * 4, pageNum * 4 + 4)}
      </div>
      <div className="mt-10 flex justify-center">
        <PageController
          pages={Math.ceil(posts.length / 4)}
          currPage={pageNum}
          setPages={setPageNum}
        />
      </div>
    </div>
  );
}
