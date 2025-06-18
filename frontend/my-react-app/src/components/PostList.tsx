import PostCard, { type PostCardProps } from './PostCard';
import { useState } from 'react';
import PageController from './PageController';
import PostFilterCategories from './PostFilterCategories';

interface PostListProps {
  posts: PostCardProps[];
}

export default function PostList({ posts }: PostListProps) {
  const [pageNum, setPageNum] = useState<number>(0);

  return (
    <div>
      <div className="mb-10">
        <PostFilterCategories />
      </div>
      <div className="space-y-4">
        {posts
          .map((post, key) => (
            <div key={key}>
              {post.type === 'project' ? (
                <PostCard
                  title={post.title}
                  body={post.body}
                  type={post.type}
                  needed_strengths={post.needed_strengths}
                  joined={post.joined}
                />
              ) : (
                <PostCard
                  author={post.author}
                  avatarUrl={post.avatarUrl}
                  timestamp={post.timestamp}
                  title={post.title}
                  body={post.body}
                  type={post.type}
                  views={post.views}
                  comments={post.comments}
                  upvotes={post.upvotes}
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
