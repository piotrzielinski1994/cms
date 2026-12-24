import { ImageBlock1Container } from '@/payload/blocks/advanced/image-block/image-block.container';
import { imageBlock1BlockPayloadConfig } from '@/payload/blocks/advanced/image-block/image-block.payload';
import { ContentContainer } from '@/payload/blocks/sections/content/content.container';
import { contentSectionPayloadConfig } from '@/payload/blocks/sections/content/content.payload';
import { CtaContainer } from '@/payload/blocks/sections/cta/cta.container';
import { ctaSectionPayloadConfig } from '@/payload/blocks/sections/cta/cta.payload';
import { FaqContainer } from '@/payload/blocks/sections/faq/faq.container';
import { faqSectionPayloadConfig } from '@/payload/blocks/sections/faq/faq.payload';
import { FeaturesContainer } from '@/payload/blocks/sections/features/features.container';
import { featuresSectionPayloadConfig } from '@/payload/blocks/sections/features/features.payload';
import { ContactUsContainer } from '@/payload/blocks/sections/form/contact-us/contact-us.container';
import { contactUsSectionPayloadConfig } from '@/payload/blocks/sections/form/contact-us/contact-us.payload';
import { Hero1Container } from '@/payload/blocks/sections/hero/hero-1/hero-1.container';
import { hero1SectionPayloadConfig } from '@/payload/blocks/sections/hero/hero-1/hero-1.payload';
import { ImageBlocksContainer } from '@/payload/blocks/sections/image-blocks/image-blocks.container';
import { imageBlocksSectionPayloadConfig } from '@/payload/blocks/sections/image-blocks/image-blocks.payload';
import { TestimonialsContainer } from '@/payload/blocks/sections/testimonials/testimonials.container';
import { testimonialsSectionPayloadConfig } from '@/payload/blocks/sections/testimonials/testimonials.payload';
import { CheckoutBlockContainer } from '@/payload/blocks/shop/checkout/checkout.container';
import { checkoutBlockPayloadConfig } from '@/payload/blocks/shop/checkout/checkout.payload';
import { ConfirmOrderBlockContainer } from '@/payload/blocks/shop/confirm-order/confirm-order.container';
import { confirmOrderBlockPayloadConfig } from '@/payload/blocks/shop/confirm-order/confirm-order.payload';
import { CreateAccountBlockContainer } from '@/payload/blocks/shop/create-account/create-account.container';
import { createAccountBlockPayloadConfig } from '@/payload/blocks/shop/create-account/create-account.payload';
import { LoginBlockContainer } from '@/payload/blocks/shop/login/login.container';
import { loginBlockPayloadConfig } from '@/payload/blocks/shop/login/login.payload';
import { OrderBlockContainer } from '@/payload/blocks/shop/order/order.container';
import { orderBlockPayloadConfig } from '@/payload/blocks/shop/order/order.payload';
import { ProductsBlockContainer } from '@/payload/blocks/shop/products/products.container';
import { productsBlockPayloadConfig } from '@/payload/blocks/shop/products/products.payload';
import type { Page } from '@/payload.types';

type RenderBlocksProps = {
  blocks: Page['sections'];
};

const blockComponents = {
  [hero1SectionPayloadConfig.slug]: Hero1Container,
  [imageBlocksSectionPayloadConfig.slug]: ImageBlocksContainer,
  [imageBlock1BlockPayloadConfig.slug]: ImageBlock1Container,
  [contactUsSectionPayloadConfig.slug]: ContactUsContainer,
  [faqSectionPayloadConfig.slug]: FaqContainer,
  [ctaSectionPayloadConfig.slug]: CtaContainer,
  [testimonialsSectionPayloadConfig.slug]: TestimonialsContainer,
  [featuresSectionPayloadConfig.slug]: FeaturesContainer,
  [contentSectionPayloadConfig.slug]: ContentContainer,
  [productsBlockPayloadConfig.slug]: ProductsBlockContainer,
  [checkoutBlockPayloadConfig.slug]: CheckoutBlockContainer,
  [confirmOrderBlockPayloadConfig.slug]: ConfirmOrderBlockContainer,
  [loginBlockPayloadConfig.slug]: LoginBlockContainer,
  [createAccountBlockPayloadConfig.slug]: CreateAccountBlockContainer,
  [orderBlockPayloadConfig.slug]: OrderBlockContainer,
};

const RenderBlocks = ({ blocks }: RenderBlocksProps) => {
  return (
    <>
      {blocks.map((block, index) => {
        const Block = blockComponents[block.blockType];
        if (!Block) return null;
        /* @ts-expect-error there may be some mismatch between the expected types here */
        return <Block key={index} {...block} disableInnerContainer />;
      })}
    </>
  );
};

export { RenderBlocks };
