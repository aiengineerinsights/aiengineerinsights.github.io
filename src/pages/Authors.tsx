
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Mail, Github, Linkedin, ExternalLink, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import profilePic from '@/assets/vishnu_lanka.jpg';
import prudhviprofilePic from '@/assets/16826_GurramPoornaPrudhvi (1).jpg';
import { topmateUrl } from "@/config/topmate";

const Authors = () => {
  const authors = [
    {
      id: "vishnu-vardhan-lanka",
      name: "Vishnu Vardhan Sai Lanka",
      role: "AI Engineer",
      avatar: profilePic,
      bio: "Passionate AI engineer with extensive experience in machine learning, deep learning, and MLOps. Focuses on building production-ready AI systems and sharing knowledge through technical writing. Also doing side quests in AI safety.",
      expertise: ["Machine Learning", "Deep Learning", "MLOps", "Python", "PyTorch"],
      experience: "4 years",
      location: "Orlando, FL",
      email: "vardhanvishnu691@gmail.com",
      github: "https://github.com/VishnuVardhanSaiLanka",
      linkedin: "https://www.linkedin.com/in/vishnu-vardhan-sai-lanka-26316016b/",
      website: "https://vishnuvardhansailanka.github.io",
      medium: undefined as string | undefined,
      devto: undefined as string | undefined,
      hashnode: undefined as string | undefined,
      topmate: undefined as string | undefined,
      achievements: [
        "Published 50+ technical articles on AI engineering",
        "Contributor to multiple open-source ML projects",
        "Speaker at AI/ML conferences",
        "Mentored 100+ aspiring AI engineers"
      ],
      currentFocus: "Multi-agent systems and LLM deployment strategies"
    },
    {
      id: "gurram-poorna-prudhvi",
      name: "Gurram Poorna Prudhvi",
      role: "AI Engineering Lead",
      avatar: prudhviprofilePic, // No profile picture provided
      bio: "Prudhvi is an AI Engineering Lead with a decade in applied AI and ML. He builds NLP, LLM and agent systems that are judged by revenue impact and business value, and takes them end to end, from data pipelines and model training to LLM applications and agentic workflows. He approaches problems through a systems lens, caring as much about reliability, cost, and evaluation as about model quality, and writes here to share practical lessons from building AI in production.",
      expertise: ["AI", "NLP", "Machine Learning", "Deep Learning", "LLMs", "AI Agents", "MLOps"],
      experience: "10 years",
      location: "Hyderabad, India",
      email: "aiengineerinsights@gmail.com",
      github: "https://github.com/poornagurram",
      linkedin: "https://linkedin.com/in/poornagurram",
      website: "https://aiengineerinsights.com",
      medium: "https://medium.com/@poornaprudhvi",
      devto: "https://dev.to/poornagurram",
      hashnode: "https://aiengineerinsights.hashnode.dev",
      topmate: topmateUrl("authors-page"),
      achievements: [
        "A decade building applied AI and ML systems with revenue impact",
        "Writes practical, engineering-first guides on LLMs and agents",
        "Focuses on reliability, evaluation, and cost of AI systems",
      ],
      currentFocus: "Democratizing AI and building reliable agentic systems"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-16">
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                Meet Our <span className="bg-gradient-hero bg-clip-text text-transparent">Authors</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                The passionate AI engineers and technical writers behind AIEngineerInsights, sharing their expertise and insights from the trenches.
              </p>
            </div>

            <div className="max-w-4xl mx-auto">
              {authors.map((author) => (
                <Card key={author.id} id={author.id} className="scroll-mt-24 mb-8 overflow-hidden bg-gradient-card border-border">
                  <div className="p-8">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-6">
                      <Avatar className="h-32 w-32 ring-4 ring-primary/20">
                        {author.avatar ? (
                          <AvatarImage src={author.avatar} alt={author.name} />
                        ) : null}
                        <AvatarFallback className="text-2xl">{author.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 text-center md:text-left">
                        <h2 className="text-3xl font-bold mb-2">{author.name}</h2>
                        <p className="text-xl text-primary mb-3">{author.role}</p>
                        <p className="text-muted-foreground mb-4">{author.bio}</p>
                        
                        <div className="flex flex-wrap gap-2 mb-4 justify-center md:justify-start">
                          {author.expertise.map((skill) => (
                            <Badge key={skill} variant="secondary">
                              {skill}
                            </Badge>
                          ))}
                        </div>

                        <p className="text-sm text-muted-foreground mb-4">
                          <span className="font-semibold text-foreground">Experience:</span> {author.experience}
                          {" · "}
                          <span className="font-semibold text-foreground">Based in:</span> {author.location}
                          {" · "}
                          <span className="font-semibold text-foreground">Currently focused on:</span> {author.currentFocus}
                        </p>

                        {author.achievements && author.achievements.length > 0 && (
                          <div className="mb-4 text-left">
                            <h3 className="text-sm font-semibold mb-2">Highlights</h3>
                            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                              {author.achievements.map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                          <Button variant="outline" size="sm" asChild>
                            <a href={`mailto:${author.email}`}>
                              <Mail className="h-4 w-4 mr-2" />
                              Email
                            </a>
                          </Button>
                          {[
                            { href: author.github, label: "GitHub", icon: <Github className="h-4 w-4 mr-2" /> },
                            { href: author.linkedin, label: "LinkedIn", icon: <Linkedin className="h-4 w-4 mr-2" /> },
                            { href: author.medium, label: "Medium", icon: <ExternalLink className="h-4 w-4 mr-2" /> },
                            { href: author.devto, label: "dev.to", icon: <ExternalLink className="h-4 w-4 mr-2" /> },
                            { href: author.hashnode, label: "Hashnode", icon: <ExternalLink className="h-4 w-4 mr-2" /> },
                            { href: author.website, label: "Website", icon: <ExternalLink className="h-4 w-4 mr-2" /> },
                          ]
                            .filter((link) => link.href)
                            .map((link) => (
                              <Button key={link.label} variant="outline" size="sm" asChild>
                                <a href={link.href} target="_blank" rel="me noopener noreferrer">
                                  {link.icon}
                                  {link.label}
                                </a>
                              </Button>
                            ))}
                          {author.topmate && (
                            <Button size="sm" className="bg-amber-600 text-white hover:bg-amber-700" asChild>
                              <a href={author.topmate} target="_blank" rel="me noopener noreferrer">
                                <Video className="h-4 w-4 mr-2" />
                                Book a 1:1
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default Authors;
