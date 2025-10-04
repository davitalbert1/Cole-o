import { PrismaClient } from "@prisma/client";

type TServices = {
    prisma: PrismaClient | null
    getPrisma: ()=> PrismaClient 
}

export const services: TServices = {
    prisma: null,
    getPrisma: function(){
        if(services.prisma) return services.prisma
        services.prisma = new PrismaClient()
        return services.prisma
    },
}
