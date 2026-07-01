import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { User, UserParsed, UserSearchCriteria } from "./UserType";
import { userService } from "./userService";

export const useGetUsers = (criteria?: UserSearchCriteria) => {
    return useQuery<User[], Error>({
        queryKey: ['users', criteria],
        queryFn: () => userService.getUsers(criteria),
    });
};

export const useCreateUser = () => {
    const queryClient = useQueryClient();

    return useMutation<User[], Error, UserParsed[]>({
        mutationFn: async (payloads: UserParsed[]) => {
            const createdUsers: User[] = [];

            for(const payload of payloads) {
                const newUser = await userService.createUser(payload);
                createdUsers.push(newUser);
            }

            return createdUsers;
        },  
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['users']});
        },
    });
};

export const useUpdateUser = () => {
    const queryClient = useQueryClient();

    return useMutation<User, Error, {ref: number, payload: Partial<User>}>({
        mutationFn: async ({ref, payload}) => {
            const user = await userService.updateUser(ref, payload);
            return user;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['users']});
        }
    });
};

export const useDeleteUser = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error, number>({
        mutationFn: (ref: number) => userService.deleteUser(ref),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
    });
};

export const usePurgeAllUsers = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error>({
        mutationFn: () => userService.purgeAllUsers(),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['users']});
        }
    });
};

export const useGetAllPosts = () => {
    return useQuery<string[], Error>({
        queryKey: ["postes"],
        queryFn: () => userService.getAllPosts()
    });
}