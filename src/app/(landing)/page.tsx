import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Zap, BookOpen } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const features = [
  {
    icon: <Zap className="h-8 w-8 text-primary" />,
    title: 'Instant Generation',
    description: 'Create engaging ESL worksheets in seconds with our powerful AI.',
  },
  {
    icon: <BookOpen className="h-8 w-8 text-primary" />,
    title: 'Customizable Content',
    description: 'Tailor worksheets to your students\' needs, from grammar to vocabulary.',
  },
  {
    icon: <CheckCircle className="h-8 w-8 text-primary" />,
    title: 'Easy to Use',
    description: 'A simple and intuitive interface designed for busy teachers.',
  },
];

export default function LandingPage() {
  const heroImage = PlaceHolderImages.find(p => p.id === "hero");
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-secondary/50 py-20 md:py-32">
        <div className="container mx-auto grid grid-cols-1 items-center gap-12 px-4 text-center md:grid-cols-2 md:text-left">
          <div className="space-y-6">
            <h1 className="font-headline text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
              Effortless ESL Worksheets with a Touch of AI
            </h1>
            <p className="text-lg text-muted-foreground">
              Stop spending hours creating materials. With WorksheetAI, you can
              generate high-quality, customized worksheets for your students in
              a fraction of the time.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row md:justify-start">
              <Button asChild size="lg">
                <Link href="/register">Get Started for Free</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="#">Learn More</Link>
              </Button>
            </div>
          </div>
           {heroImage && <Image
              src={heroImage.imageUrl}
              alt="Hero image showing a teacher using WorksheetAI"
              width={600}
              height={400}
              className="mx-auto rounded-lg shadow-2xl"
              data-ai-hint={heroImage.imageHint}
            />}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <h2 className="font-headline text-3xl font-bold md:text-4xl">
              Why Teachers Love WorksheetAI
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Discover the features that make worksheet creation a breeze.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="text-center">
                <CardHeader>
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    {feature.icon}
                  </div>
                  <CardTitle className="font-headline text-xl">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary/5 py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-headline text-3xl font-bold">
            Ready to Save Time?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Join hundreds of teachers and start creating smarter.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/register">Sign Up Now</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
