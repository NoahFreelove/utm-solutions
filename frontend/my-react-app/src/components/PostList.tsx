import PostCard, { type PostCardProps } from './PostCard';

interface PostListProps {
  posts: PostCardProps[];
}

export default function PostList({ posts }: PostListProps) {
  return (
    <div className="space-y-4">
      {posts.map((post, key) => (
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
      ))}
    </div>
  );
}
