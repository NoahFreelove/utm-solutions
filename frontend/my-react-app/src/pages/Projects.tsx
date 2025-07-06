import Layout from '@/components/Layout';

export default function Projects() {


  return (
    <Layout>
      <div className="flex justify-center mt-[50px] mb-[20px]">
        <h1 className="text-5xl font-bold">Projects</h1>
      </div>
      <div className="flex justify-center mb-[20px]">
        <h4>Explore and join existing projects.</h4>
      </div>
      <div className="flex justify-center mt-[50px] mb-[20px]">
          <h5>This page is currently a work in progress. Check back later!</h5>
      {/*TODO: Setup project list component*/}
      </div>
    </Layout>
  );
}
