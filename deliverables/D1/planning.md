# Ontario Public Service

## Product Details
 
#### Q1: What is the product?
The product is a website which enabled Ontario Public Service (OPS) members to communicate their ideas and work together 
with unique perspectives on issues and solutions to enhance the public service. The website will include functionality
to post anonymously and to post with your identity so members have no fear of reprimand from their managers. The website
will be similar to a discussion board or Q&A form, but strictly focused on about working together on ideas. The website
will not tolerate political views or any harassment. John - our partner, has extensive experience in the OPS and would 
like this tool to enable collaboration between any members in the OPS and to get rid of the borders which ministries 
and managers create to limit collaboration.


#### Q2: Who are your target users?
Anyone who works for the ontario public service:
All public servants 

#### Q3: Why would your users choose your product? What are they using today to solve their problem/need?
OPS users would choose your website because there used to be a platform (Microsoft Yammer) to communicate amongst OPS members
which gathered a large and consistent userbase. People could share ideas, and it led to successful programs, however it was
unfocused and got shut down due to political issues. Since the platform has been removed, nothing has taken its place. 
We aim to be a platform focused on idea sharing and collaboration which is free of politics. This will let OPS workers
feel free and comfortable to share their ideas on improving public service. We will make the website accessible and easy
to use to make sure that there are no hurdles in the transition to our platform.


#### Q4: What are the user stories that make up the Minimum Viable Product (MVP)?
1. As a member of the public service I would like to participate and crowdsource my thinking to help problems that affect the public service
by posting on a forum

2. I want to be able to voice my ideas anonymously and followup with others in a discussion form like page.

3. I want to be able to collaborate with other service workers on featured OPS challenges which appear on my dashboard.
4. As a user of the app I want access to an explore page where I can explore projects I have an affinity for
5. As a user of the app I'd like to be able to find people based on what they have an affinity for on an explore page.
6. I want to be able to collaborate in an accessible and inclusive environment to accommodate my needs
7. I would like to be able to view a page which has only posts from people I follow so I can keep up to date with their projects

#### Q5: Have you decided on how you will build it? Share what you know now or tell us the options you are considering.
We will use Node.js with express, drizzle (ORM), and TypeScript for our backend. We will store data using a Postgresql database.

The front end will interact with the backend using HTTP requests (Get, Post, Patch, Put, Delete, etc.). The API from there
will interact with our Postgresql database using the Drizzle ORM to ensure we handle our data properly using Models. This keeps
the website secure from SQL Injection Vulnerabilities.

Our frontend will consist of React.js and Tailwind css. We are considering using the Material UI component library.

The application will be deployed to a Microsoft Azure server which we will run Nginx on to host the website, and then
create a reverse proxy to our api. The database will be running on the server as a daemon.

OpenAI's api will be used for the use of AI to filter content and messages on the platform.

The following architecture diagram shows the key components and workflow of our full-stack web application, demonstrating how data flows from the React frontend through the Express.js API layer to the Postgres database via Drizzle ORM.

![Architecture Diagram](./architecture.png)

----
## Intellectual Property Confidentiality Agreement 
> Note this section is **not marked** but must be completed briefly if you have a partner. If you have any questions, please ask on Piazza.
>  
**By default, you own any work that you do as part of your coursework.** However, some partners may want you to keep the project confidential after the course is complete. As part of your first deliverable, you should discuss and agree upon an option with your partner. Examples include:
1. You can share the software and the code freely with anyone with or without a license, regardless of domain, for any use.
>2. You can upload the code to GitHub or other similar publicly available domains.
3. You will only share the code under an open-source license with the partner but agree to not distribute it in any way to any other entity or individual. 
4. You will share the code under an open-source license and distribute it as you wish but only the partner can access the system deployed during the course.
5. You will only reference the work you did in your resume, interviews, etc. You agree to not share the code or software in any capacity with anyone unless your partner has agreed to it.


**Briefly describe which option you have agreed to.**

We are using the GPL-3 license. We chose this license because we agreed to make the software free to use and distribute,
but wanted to make sure that other entities couldn't copy the project then make a closed source version.
The GPL-3 License enforces that anyone is free to copy the code so long as they make their source also available to the public.
----

## Teamwork Details

#### Q6: Have you met with your team?

Do a team-building activity in-person or online. This can be playing an online game, meeting for bubble tea, lunch, or any other activity you all enjoy.
* Get to know each other on a more personal level.
* Provide a few sentences on what you did and share a picture or other evidence of your team building activity.
* Share at least three fun facts from members of you team (total not 3 for each member).

Yes! Our team met in person at the UTM campus for a team building session. We grabbed some food from blind duck and spent time together on campus getting to know each other outside of our project work.

**Fun Facts:**
1. George was once an anthem buddy at a Toronto Raptors game and stood in front of Fred Vanvleet during the national anthem.
2. Ahsan went on a 2 month long trip with his family, visiting over 10 countries across Europe and the Middle East, including England, Wales,
   Saudi Arabia, and Oman.
3. Nathan likes playing sports like volleyball and basketball during his free time.
4. Zikora is a big athletics fan, and got to travel to Paris for the 2024 Olympic Games.

**Evidence of our activity:**

![Team Building Activity](./team_activity_proof.jpg)

#### Q7: What are the roles & responsibilities on the team?

Describe the different roles on the team and the responsibilities associated with each role. 
 * Roles should reflect the structure of your team and be appropriate for your project. One person may have multiple roles.  
 * Add role(s) to your Team-[Team_Number]-[Team_Name].csv file on the main folder.
 * At least one person must be identified as the dedicated partner liaison. They need to have great organization and communication skills.
 * Everyone must contribute to code. Students who don't contribute to code enough will receive a lower mark at the end of the term.

List each team member and:
 * A description of their role(s) and responsibilities including the components they'll work on and non-software related work
 * Why did you choose them to take that role? Specify if they are interested in learning that part, experienced in it, or any other reasons. Do no make things up. This part is not graded but may be reviewed later.

 ### Michal Buczek (`buczekmi`)
**Role:** Full Stack Developer  
**Responsibilities:**
- Works across the frontend and backend.
- Assists in integrating UI components with backend APIs.
- Helps with testing and debugging site functionality.  

**Why:** 
Michal is interested in becoming proficient in full-stack development and contributing across the board.

---

### Zikora Chinedu (`chineduz`)
**Role:** Full Stack Developer  
**Responsibilities:**
- Develops and maintains core features across both frontend and backend.
- Works on connecting UI components to backend services using API calls.
- Helps build responsive layouts and dynamic user interactions.
- Contributes to overall code quality and project documentation.  

**Why:** 
Zikora is interested in improving as a full-stack developer and is focused on gaining hands-on experience in full-stack development.

---

### Noah Freelove (`freelove`)  
**Role:** Full Stack Developer / **Project Manager** / **Partner Liaison**  
**Responsibilities:**
- Manages team organization, deadlines, and task assignments.
- Acts as the main point of contact with the project partner.
- Builds features across the stack and supports deployment workflows.  

**Why:**
Noah is organized, communicates effectively, and volunteered to lead project coordination while staying hands on with the code.

---

### George Ghobros (`ghobrosg`)  
**Role:** Backend Developer  
**Responsibilities:**
- Develops REST APIs.
- Designs and maintains database schema and query efficiency.
- Ensures backend services are secure. 

**Why:** 
George has backend experience and is focused on improving his skills in backend and API architecture.

---

### Ahsan Malik (`malika91`)  
**Role:** Backend Developer  
**Responsibilities:**
- Leads API development, including route planning and creating endpoints.
- Ensures consistent and scalable backend structure.
- Works closely with frontend devs for API integration.  

**Why:** 
Ahsan is specifically interested in learning to design and build APIs and wants to lead this portion of the system.

---

### Nathan Carlo Maniego (`maniegon`)  
**Role:** Frontend Developer  
**Responsibilities:**
- Implements interactive UI components using React.
- Ensures the frontend is responsive and user-friendly.
- Integrates frontend with backend APIs.  

**Why:**
Nathan enjoys UI/UX development and wants to build up his frontend skills during this project.

---


#### Q8: How will you work as a team?

Describe meetings (and other events) you are planning to have. 
 * When and where? Recurring or ad hoc? In-person or online?
 * What's the purpose of each meeting?
 * Other events could be coding sessions, code reviews, quick weekly sync meeting online, etc.
 * You should have 2 meetings with your project partner (if you have one) before D1 is due. Describe them here:
   * You must keep track of meeting minutes and add them to your repo under "deliverables/minutes" folder
   * You must have a regular meeting schedule established for the rest of the term.  

Our team will meet with our project partner every Tuesday at 6:30 PM via a recurring Zoom meeting to discuss progress, clarify requirements,
and gather feedback. In addition to that, we hold team meetings every Thursday at 7:00 PM online to review work, assign tasks,
and plan for sprints. Beyond these, we may schedule ad hoc coding sessions or code reviews as needed.
Meeting minutes will be documented and stored in the deliverables/minutes folder. 
  
#### Q9: How will you organize your team?

List/describe the artifacts you will produce in order to organize your team.       

 * Artifacts can be To-Do lists, Task boards, schedule(s), meeting minutes, etc. <br>
  To organize our team effectively, we will produce the following artifacts:

   - Task Board (Jira): A shared digital board where tasks are created, assigned, prioritized, and tracked across different stages (e.g., To Do, In Progress, Done).
   - Meeting Minutes: Summaries of each meeting that capture key decisions, discussion points, and assigned action items, ensuring clarity and accountability.
 * We want to understand:
   * How do you keep track of what needs to get done? (You must grant your TA and partner access to systems you use to manage work) <br>
   We use Jira to keep track of what needs to get done, organizing our work into user stories, tasks, and bugs within sprints. This helps us stay aligned as a team, prioritize effectively, and ensure nothing falls through the cracks as we move through the development cycle.
   * **How do you prioritize tasks?** <br>
     We prioritize tasks by first addressing critical bugs and core features that impact the user experience. We rely on agile boards and task management tools to stay organized, ensuring that high-impact work is completed before turning to performance tuning and design enhancements.
   * How do tasks get assigned to team members? <br>
   Team members are assigned tasks based on their role. For example, if a task is related to the backend, the team member whose role is related to backend developement will be assigned the task since it is related to their role.
   * How do you determine the status of work from inception to completion? <br>
     To determine the status of work, we use the Board feature on Jira, which starts of a task with a status of "Not started", then moves it to "In Progress", after that to "Almost Done" and when the task is finished it obtains a status of "Done". If there is a issue with the task (for example if a Team Member is delayed or the task cannot be completed until a preceding task is completed), the task can get a status of "Blocked".

#### Q10: What are the rules regarding how your team works?

**Communications:**
 * What is the expected frequency? What methods/channels will be used? <br>
   We communicate 3 times a week. On Tuesdays, we communicate with our partner John through Zoom, on Wednesday, we communicate with our TA Pritish through Zoom. On Thursdays, we communicate as a team together through Discord. We also have a group messaging thread on Discord.
 * If you have a partner project, what is your process for communicating with your partner? <br>
   We communicate with our partner every Tuesday through Zoom.
 
**Collaboration: (Share your responses to Q8 & Q9 from A1)**
 * How are people held accountable for attending meetings, completing action items? Is there a moderator or process? <br>
  People are held accountable through clearly assigned action items in our Jira board, where responsibilities and due dates are tracked and visible to the whole team. During meetings, a designated moderator helps guide the discussion, ensures everyone is heard, and follows up on outstanding tasks.
 * How will you address the issue if one person doesn't contribute or is not responsive? <br>
   If someone isn’t contributing or is unresponsive, we would first reach out directly to check in and understand if there’s a reason for the delay. If the issue persists, we’d bring it up in a team setting or with a supervisor to find a fair solution and redistribute the work if necessary.

## Organisation Details

#### Q11. How does your team fit within the overall team organisation of the partner?
* Given the team structure of your partner, what role do you think your team will play?
  - Given that our partner John is an individual with a lot of experience in the Ontario Public Service and doesn’t have a big team, our team acts as his dedicated software development team. We help take his ideas and knowledge and turn them into a working and deployable project.
  - Our team will focus on product development, building new features and the core functionality of the website.
* Examples include product development that includes developing new features, or quality assurance that includes developing features that test the product reliability, or software maintenance that includes fixing crucial bugs in the product.
* Provide examples of why you think you fit this role.
  - We have experience building full products from scratch, including both frontend and backend, which fits the partner’s need for a website.
  - Besides development, we also have experience in QA. We build testing tools and run tests to make sure features work well and stay reliable.


#### Q12. How does your project fit within the overall product from the partner?
* Look at the big picture of the product and think about how your project fits into this product.
* Is your project the first step towards building this product? Is it the first prototype? Are you developing the frontend of a product whose backend is developed by the partner? Are you building the release pipelines for a product that is developed by the partner? Are you building a core feature set and take full ownership of these features?
* You should also provide details of who else is contributing to what parts of the product, if you have this information. This is more important if the project that you will be working on has strong coupling with parts that will be contributed to by members other than your team (e.g. from partner).
* You can be creative for these questions and even use a graphical or pictorial representation to demonstrate the fit.

Our project is the first step towards building the overall product. We are developing the first prototype that demonstrates the key features and core functionality. We are building both the frontend and backend from scratch, leading the development of main features, including user authentication, discussion forums, and moderation tools. Since our partner is an experienced OPS professional but doesn't have a large development team, our team provides the main technical expertise. Currently, there are no other contributors involved in the development. We handle all development tasks, including architecture, coding, testing, and deployment. We plan to maintain close communication with the partner to ensure our work aligns with their vision of the product.

## Potential Risks

#### Q13. What are some potential risks to your project?
* Now that you have defined your project, what risks can you identify that might impact it?
* Some examples of risks at this planning stage could include:
  * Uncertainties regarding a specific feature
  * Lack of clarity in execution
  * Insufficient discussion with partners
  * User stories that are too abstract or too simple
* For each risk, provide a brief bullet point and then explain the risk in detail. <br>

**Some potential risks to our project include:**

- **Unclear boundaries on acceptable content and moderation policies**  
  While the site aims to exclude political content and harassment, enforcing this effectively is a challenge. The line between political commentary and constructive criticism can be blurry, and relying solely on OpenAI’s API for moderation may lead to inconsistent filtering or over censorship, which could discourage users from participating.

- **Over-reliance on anonymous posting**  
  Anonymous features are crucial for safety and openness, but they may also reduce accountability and make moderation more difficult. Striking the right balance between anonymity and responsibility is essential to prevent misuse and maintain a respectful, constructive space.

- **Ambiguity in user stories and MVP scope**  
  Some user stories are abstract (e.g., "I want to collaborate in an accessible and inclusive environment"), which can make it difficult to translate them into concrete features. This could lead to scope creep or underdeveloped implementations that don't meet user needs.

- **Integration complexity and security concerns**  
  Integrating OpenAI's API for content filtering, hosting on Azure with Nginx, and connecting a custom backend through a reverse proxy adds technical complexity. Misconfigurations or overlooked security flaws (e.g., in user authentication or data storage) could introduce vulnerabilities that compromise user data or platform integrity.

- **Lack of real-time feedback from OPS users**  
  Without continuous validation from actual OPS members during development, we risk building a product that doesn’t align with their workflows or expectations. Early and ongoing feedback is crucial to ensure relevance and usability.

- **Scalability and server performance under load**  
  As the platform aims to serve all OPS members, sudden spikes in usage could lead to server strain or downtime if performance optimization and load balancing are not adequately planned for in advance.

#### Q14. What are some potential mitigation strategies for the risks you identified?
* Examples of mitigation strategies:
  * More communication with the partner might help with improving clarity.
  * Adding more details for an user story might make it less abstract.
  * Adding an extra user story might increase the project complexity, making it less simple.
* It's ok if you are unable to find mitigation strategies for all the risks right now.

* Clarify content and moderation policies:
  - Work closely with John to define clear content guidelines and combine automated filtering with human review.

* Manage anonymous posting risks: 
  - Implement an anonymity system, add community moderation features, and establish clear consequences to balance user privacy and accountability.

* Refine project scope and user stories: 
  - Work closely with John to turn vague user stories into clear, simple tasks and use wireframes or mockups to make sure everyone understands what needs to be built.

* Security and scalability:
  - Follow strong security practices, set up special testing areas to catch issues early, keep an eye on how the system performs under stress, and roll out the product in stages to make sure everything runs smoothly.
