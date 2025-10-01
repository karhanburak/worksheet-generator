import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Star, Zap } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const plans = [
    {
        name: 'Weekly Plan',
        price: '$4.99',
        period: '/week',
        credits: '50 credits',
        features: ['50 worksheet generations', 'Access to all templates', 'Standard support']
    },
    {
        name: 'Monthly Plan',
        price: '$14.99',
        period: '/month',
        credits: '200 credits',
        features: ['200 worksheet generations', 'Access to all templates', 'Priority support', 'Early access to new features'],
        popular: true
    }
]

export default function BillingPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold font-headline">Billing & Subscription</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Current Plan</CardTitle>
          <CardDescription>You are currently on the <span className="text-primary font-semibold">Free Tier</span>.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">You have used 3 of 10 free worksheet generations.</p>
        </CardContent>
        <CardFooter>
            <Button>Upgrade Plan</Button>
        </CardFooter>
      </Card>

      <Separator />

      <div>
        <h2 className="text-2xl font-bold font-headline mb-4">Choose your Plan</h2>
        <div className="grid md:grid-cols-2 gap-6">
            {plans.map(plan => (
                <Card key={plan.name} className={`flex flex-col ${plan.popular ? 'border-primary' : ''}`}>
                    {plan.popular && <div className="bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider py-1 px-3 self-start rounded-br-lg rounded-tl-lg">Most Popular</div>}
                    <CardHeader>
                        <CardTitle className="font-headline">{plan.name}</CardTitle>
                        <div className="flex items-baseline gap-1">
                            <span className="text-4xl font-bold">{plan.price}</span>
                            <span className="text-muted-foreground">{plan.period}</span>
                        </div>
                        <CardDescription>{plan.credits}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <ul className="space-y-2 text-sm">
                            {plan.features.map(feature => (
                                <li key={feature} className="flex items-center gap-2">
                                    <Check className="h-4 w-4 text-green-500" />
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full">
                            {plan.popular ? <Star className="mr-2 h-4 w-4" /> : null}
                            Choose Plan
                        </Button>
                    </CardFooter>
                </Card>
            ))}
        </div>
      </div>
      
      <Separator />
      
      <div>
        <h2 className="text-2xl font-bold font-headline mb-4">Need more Credits?</h2>
        <Card className="max-w-md">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Zap className="h-5 w-5 text-yellow-500" /> Credit Top-up</CardTitle>
                <CardDescription>Purchase extra credits without changing your plan.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="credits">Credit Amount</Label>
                    <Select>
                        <SelectTrigger id="credits">
                            <SelectValue placeholder="Select amount" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="50">50 credits for $2.99</SelectItem>
                            <SelectItem value="100">100 credits for $4.99</SelectItem>
                            <SelectItem value="250">250 credits for $9.99</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
            <CardFooter>
                <Button>Purchase Credits</Button>
            </CardFooter>
        </Card>
      </div>

    </div>
  );
}
